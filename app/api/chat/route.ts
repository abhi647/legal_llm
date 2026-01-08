import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { retrieveTopK, formatContextForLLM, extractCitations } from '@/lib/rag'
import { callClaude, SYSTEM_PROMPTS } from '@/lib/claude'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { caseId, threadType, mode, message, docIds } = body

    if (!caseId || !threadType || !message) {
      return NextResponse.json(
        { error: 'caseId, threadType, and message are required' },
        { status: 400 }
      )
    }

    // Get or create chat thread
    let thread = await prisma.chatThread.findFirst({
      where: {
        caseId,
        type: threadType
      }
    })

    if (!thread) {
      thread = await prisma.chatThread.create({
        data: {
          caseId,
          type: threadType,
          mode: mode || 'RESEARCH'
        }
      })
    }

    // Get documents for context
    const documents = await prisma.document.findMany({
      where: {
        caseId,
        ...(docIds && docIds.length > 0 ? { id: { in: docIds } } : {})
      }
    })

    // Retrieve relevant chunks
    const relevantChunks = retrieveTopK(message, documents, 5)
    const context = formatContextForLLM(relevantChunks)
    const citations = extractCitations(relevantChunks)

    // Get system prompt based on thread type
    const systemPrompt =
      threadType === 'DOC_CHAT' ? SYSTEM_PROMPTS.DOC_CHAT :
        threadType === 'QNA' ? SYSTEM_PROMPTS.QNA :
          threadType === 'DRAFT' ? SYSTEM_PROMPTS.DRAFT :
            threadType === 'RESEARCH' ? SYSTEM_PROMPTS.RESEARCH :
              SYSTEM_PROMPTS.DOC_CHAT

    // Build message with context
    const userMessage = context
      ? `Context from case documents:\n\n${context}\n\n---\n\nUser question: ${message}`
      : message

    // Call Claude
    const response = await callClaude([{ role: 'user', content: userMessage }], systemPrompt)

    // Save messages
    await prisma.chatMessage.create({
      data: {
        threadId: thread.id,
        role: 'user',
        content: message
      }
    })

    const assistantMessage = await prisma.chatMessage.create({
      data: {
        threadId: thread.id,
        role: 'assistant',
        content: response.content,
        citationsJson: citations.length > 0 ? JSON.stringify(citations) : null
      }
    })

    return NextResponse.json({
      message: assistantMessage,
      threadId: thread.id
    })
  } catch (error) {
    console.error('Error in chat:', error)
    return NextResponse.json({ error: 'Failed to process chat' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { formatContextForLLM } from '@/lib/rag'
import { callClaude, SYSTEM_PROMPTS } from '@/lib/claude'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { caseId, summaryType, mode } = body

    if (!caseId) {
      return NextResponse.json({ error: 'caseId is required' }, { status: 400 })
    }

    // Get case and documents
    const caseData = await prisma.case.findUnique({
      where: { id: caseId },
      include: {
        documents: true
      }
    })

    if (!caseData) {
      return NextResponse.json({ error: 'Case not found' }, { status: 404 })
    }

    // Build context from all documents
    const allChunks = caseData.documents
      .filter(doc => doc.extractedText)
      .map((doc, idx) => ({
        docId: doc.id,
        filename: doc.filename,
        chunkIndex: 0,
        text: doc.extractedText!.slice(0, 3000) // Limit per doc to avoid token limits
      }))

    const context = formatContextForLLM(allChunks)

    if (!context) {
      return NextResponse.json(
        { error: 'No documents with extracted text found' },
        { status: 400 }
      )
    }

    // Build prompt based on summary type
    let prompt = `Based on the following case documents, create a comprehensive legal case summary:\n\n${context}\n\n`

    prompt += `Please provide:
1. Executive Summary (2-3 paragraphs)
2. Procedural Timeline (chronological list of key events)
3. Key Issues and Claims (organized by issue)
4. Risk Assessment (potential exposures and liabilities)

Use clear headings and cite specific documents where appropriate.`

    // Call Claude
    const response = await callClaude(
      [{ role: 'user', content: prompt }],
      SYSTEM_PROMPTS.SUMMARY
    )

    // Save as draft
    const draft = await prisma.draft.create({
      data: {
        caseId,
        title: `Case Summary - ${new Date().toLocaleDateString()}`,
        type: 'SUMMARY',
        content: response.content
      }
    })

    return NextResponse.json(draft)
  } catch (error) {
    console.error('Error generating summary:', error)
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 })
  }
}

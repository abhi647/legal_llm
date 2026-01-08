import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { formatContextForLLM } from '@/lib/rag'
import { callClaude, SYSTEM_PROMPTS } from '@/lib/claude'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { caseId, draftType, instructions, mode } = body

    if (!caseId || !draftType) {
      return NextResponse.json(
        { error: 'caseId and draftType are required' },
        { status: 400 }
      )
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
        text: doc.extractedText!.slice(0, 3000)
      }))

    const context = formatContextForLLM(allChunks)

    // Build prompt based on draft type
    let prompt = ''
    let title = ''

    if (draftType === 'MOTION_TO_DISMISS') {
      title = 'Motion to Dismiss'
      prompt = `Based on the following case documents:\n\n${context}\n\n`
      prompt += `Draft a Motion to Dismiss pursuant to Rule 12(b)(6) for failure to state a claim. ${instructions || ''}\n\n`
      prompt += `Include:
I. INTRODUCTION
II. FACTUAL BACKGROUND (cite documents)
III. ARGUMENT
   A. Standard of Review
   B. Analysis (specific grounds for dismissal based on documents)
IV. CONCLUSION

Use proper legal formatting and citations.`
    } else if (draftType === 'OPPOSITION') {
      title = 'Opposition Brief'
      prompt = `Based on the following case documents:\n\n${context}\n\n`
      prompt += `Draft an Opposition outline. ${instructions || ''}\n\n`
      prompt += `Include key arguments and supporting facts from the documents.`
    } else if (draftType === 'MEMO') {
      title = 'Legal Memorandum'
      prompt = `Based on the following case documents:\n\n${context}\n\n`
      prompt += `Draft a legal memorandum analyzing the key issues. ${instructions || ''}\n\n`
      prompt += `Use IRAC format (Issue, Rule, Application, Conclusion) and cite documents.`
    } else {
      title = `Draft - ${draftType}`
      prompt = `Based on the following case documents:\n\n${context}\n\n`
      prompt += `Draft the requested legal document: ${draftType}. ${instructions || ''}`
    }

    // Call Claude
    const response = await callClaude(
      [{ role: 'user', content: prompt }],
      SYSTEM_PROMPTS.DRAFT
    )

    // Save as draft
    const draft = await prisma.draft.create({
      data: {
        caseId,
        title,
        type: draftType,
        content: response.content
      }
    })

    return NextResponse.json(draft)
  } catch (error) {
    console.error('Error generating draft:', error)
    return NextResponse.json({ error: 'Failed to generate draft' }, { status: 500 })
  }
}

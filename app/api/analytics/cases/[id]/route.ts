import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Verify case exists
    const caseData = await prisma.case.findUnique({
      where: { id },
      include: {
        documents: {
          orderBy: { createdAt: 'asc' }
        },
        drafts: {
          orderBy: { createdAt: 'asc' }
        },
        chatThreads: {
          include: {
            messages: true
          },
          orderBy: { createdAt: 'asc' }
        },
        researchRuns: {
          orderBy: { createdAt: 'asc' }
        }
      }
    })

    if (!caseData) {
      return NextResponse.json({ error: 'Case not found' }, { status: 404 })
    }

    // Calculate case-specific analytics
    const totalDocuments = caseData.documents.length
    const documentsWithText = caseData.documents.filter(d => d.extractedText).length
    const documentCoverage = totalDocuments > 0
      ? Math.round((documentsWithText / totalDocuments) * 100)
      : 0

    // Chat thread analytics
    const threadsByType = caseData.chatThreads.reduce((acc, thread) => {
      if (!acc[thread.type]) acc[thread.type] = 0
      acc[thread.type]++
      return acc
    }, {} as Record<string, number>)

    const totalMessages = caseData.chatThreads.reduce(
      (sum, thread) => sum + thread.messages.length,
      0
    )

    // Draft analytics
    const draftsByType = caseData.drafts.reduce((acc, draft) => {
      if (!acc[draft.type]) acc[draft.type] = 0
      acc[draft.type]++
      return acc
    }, {} as Record<string, number>)

    // Document upload timeline
    const documentTimeline = caseData.documents.map(doc => ({
      date: doc.createdAt,
      filename: doc.filename,
      hasText: !!doc.extractedText
    }))

    // Draft generation timeline
    const draftTimeline = caseData.drafts.map(draft => ({
      date: draft.createdAt,
      title: draft.title,
      type: draft.type
    }))

    // Activity timeline
    const activityTimeline = caseData.chatThreads.map(thread => ({
      date: thread.createdAt,
      type: thread.type,
      messageCount: thread.messages.length
    }))

    return NextResponse.json({
      case: {
        id: caseData.id,
        title: caseData.title,
        status: caseData.status,
        priority: caseData.priority,
        practiceArea: caseData.practiceArea,
        caseValue: caseData.caseValue,
        deadline: caseData.deadline,
        riskStatus: caseData.riskStatus,
        createdAt: caseData.createdAt
      },
      metrics: {
        totalDocuments,
        documentsWithText,
        documentCoverage,
        totalDrafts: caseData.drafts.length,
        totalThreads: caseData.chatThreads.length,
        totalMessages,
        totalResearchRuns: caseData.researchRuns.length
      },
      distribution: {
        threadsByType,
        draftsByType
      },
      timeline: {
        documents: documentTimeline,
        drafts: draftTimeline,
        activity: activityTimeline
      }
    })
  } catch (error) {
    console.error('Error fetching case analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch case analytics' },
      { status: 500 }
    )
  }
}

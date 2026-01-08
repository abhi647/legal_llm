import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateAnalytics, getUpcomingDeadlines } from '@/lib/analytics'

export async function GET() {
  try {
    // Fetch all cases with counts
    const cases = await prisma.case.findMany({
      include: {
        _count: {
          select: {
            documents: true,
            drafts: true,
            chatThreads: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Fetch all documents for coverage calculation
    const documents = await prisma.document.findMany()

    // Fetch all drafts for analytics
    const drafts = await prisma.draft.findMany()

    // Calculate comprehensive analytics
    const analytics = calculateAnalytics(cases, documents, drafts)

    // Get upcoming deadlines
    const upcomingDeadlines = getUpcomingDeadlines(cases, 30)

    // Get top cases by value
    const topCasesByValue = cases
      .filter(c => c.caseValue && c.caseValue > 0)
      .sort((a, b) => (b.caseValue || 0) - (a.caseValue || 0))
      .slice(0, 5)
      .map(c => ({
        id: c.id,
        title: c.title,
        value: c.caseValue,
        status: c.status,
        practiceArea: c.practiceArea
      }))

    return NextResponse.json({
      ...analytics,
      deadlinesList: upcomingDeadlines,
      topCasesByValue
    })
  } catch (error) {
    console.error('Error fetching analytics overview:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}

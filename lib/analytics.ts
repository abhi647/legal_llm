import { Case, Document, Draft, ChatThread, ChatMessage } from '@prisma/client'

// Types for analytics data
export interface CaseWithCounts extends Case {
  _count: {
    documents: number
    drafts: number
    chatThreads: number
  }
}

export interface AnalyticsOverview {
  totalCases: number
  activeCases: number
  closedCases: number
  pendingCases: number
  onHoldCases: number
  totalCaseValue: number
  atRiskCases: number
  upcomingDeadlines: number
  totalDocuments: number
  documentsWithText: number
  documentCoverage: number
  totalDrafts: number
  totalThreads: number
  estimatedInteractions: number
  resolutionRate: number
  statusDistribution: Array<{ status: string; count: number; value: number }>
  practiceAreaDistribution: Array<{ area: string; count: number; value: number }>
  riskDistribution: Array<{ risk: string; count: number }>
  priorityDistribution: Array<{ priority: string; count: number }>
}

export interface TimelineDataPoint {
  date: string
  casesCreated: number
  documentsUploaded: number
  draftsGenerated: number
  chatMessages: number
}

export interface UpcomingDeadline {
  caseId: string
  caseTitle: string
  deadline: Date
  daysRemaining: number
  priority: string
  status: string
  practiceArea: string | null
}

// Calculate comprehensive analytics from cases
export function calculateAnalytics(
  cases: CaseWithCounts[],
  documents?: Document[],
  drafts?: Draft[]
): AnalyticsOverview {
  const now = new Date()
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

  // Count cases by status
  const activeCases = cases.filter(c => c.status === 'ACTIVE').length
  const closedCases = cases.filter(c => c.status === 'CLOSED').length
  const pendingCases = cases.filter(c => c.status === 'PENDING').length
  const onHoldCases = cases.filter(c => c.status === 'ON_HOLD').length

  // Calculate total case value
  const totalCaseValue = cases.reduce((sum, c) => sum + (c.caseValue || 0), 0)

  // Count at-risk cases
  const atRiskCases = cases.filter(c => c.riskStatus === 'HIGH').length

  // Count upcoming deadlines (next 30 days)
  const upcomingDeadlines = cases.filter(
    c => c.deadline && new Date(c.deadline) >= now && new Date(c.deadline) <= thirtyDaysFromNow
  ).length

  // Document metrics
  const totalDocuments = cases.reduce((sum, c) => sum + c._count.documents, 0)
  const documentsWithText = documents
    ? documents.filter(d => d.extractedText !== null).length
    : 0
  const documentCoverage = totalDocuments > 0
    ? Math.round((documentsWithText / totalDocuments) * 100)
    : 0

  // AI usage metrics
  const totalDrafts = cases.reduce((sum, c) => sum + c._count.drafts, 0)
  const totalThreads = cases.reduce((sum, c) => sum + c._count.chatThreads, 0)
  const estimatedInteractions = totalThreads * 12 // Rough estimate

  // Resolution rate
  const resolutionRate = cases.length > 0
    ? Math.round((closedCases / cases.length) * 100)
    : 0

  // Status distribution with values
  const statusDistribution = [
    {
      status: 'Active',
      count: activeCases,
      value: cases.filter(c => c.status === 'ACTIVE').reduce((sum, c) => sum + (c.caseValue || 0), 0)
    },
    {
      status: 'Pending',
      count: pendingCases,
      value: cases.filter(c => c.status === 'PENDING').reduce((sum, c) => sum + (c.caseValue || 0), 0)
    },
    {
      status: 'On Hold',
      count: onHoldCases,
      value: cases.filter(c => c.status === 'ON_HOLD').reduce((sum, c) => sum + (c.caseValue || 0), 0)
    },
    {
      status: 'Closed',
      count: closedCases,
      value: cases.filter(c => c.status === 'CLOSED').reduce((sum, c) => sum + (c.caseValue || 0), 0)
    }
  ].filter(item => item.count > 0)

  // Practice area distribution
  const practiceAreas = cases.reduce((acc, c) => {
    if (!c.practiceArea) return acc
    if (!acc[c.practiceArea]) {
      acc[c.practiceArea] = { count: 0, value: 0 }
    }
    acc[c.practiceArea].count++
    acc[c.practiceArea].value += c.caseValue || 0
    return acc
  }, {} as Record<string, { count: number; value: number }>)

  const practiceAreaDistribution = Object.entries(practiceAreas).map(([area, data]) => ({
    area,
    count: data.count,
    value: data.value
  }))

  // Risk distribution
  const riskCounts = cases.reduce((acc, c) => {
    if (!acc[c.riskStatus]) acc[c.riskStatus] = 0
    acc[c.riskStatus]++
    return acc
  }, {} as Record<string, number>)

  const riskDistribution = Object.entries(riskCounts).map(([risk, count]) => ({
    risk,
    count
  }))

  // Priority distribution
  const priorityCounts = cases.reduce((acc, c) => {
    if (!acc[c.priority]) acc[c.priority] = 0
    acc[c.priority]++
    return acc
  }, {} as Record<string, number>)

  const priorityDistribution = Object.entries(priorityCounts).map(([priority, count]) => ({
    priority,
    count
  }))

  return {
    totalCases: cases.length,
    activeCases,
    closedCases,
    pendingCases,
    onHoldCases,
    totalCaseValue,
    atRiskCases,
    upcomingDeadlines,
    totalDocuments,
    documentsWithText,
    documentCoverage,
    totalDrafts,
    totalThreads,
    estimatedInteractions,
    resolutionRate,
    statusDistribution,
    practiceAreaDistribution,
    riskDistribution,
    priorityDistribution
  }
}

// Calculate activity timeline for the last N days
export function calculateTimeline(
  cases: Case[],
  documents: Document[],
  drafts: Draft[],
  messages: ChatMessage[],
  days: number = 30
): TimelineDataPoint[] {
  const now = new Date()
  const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)

  // Create array of dates
  const timeline: TimelineDataPoint[] = []
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000)
    timeline.push({
      date: date.toISOString().split('T')[0],
      casesCreated: 0,
      documentsUploaded: 0,
      draftsGenerated: 0,
      chatMessages: 0
    })
  }

  // Count cases created per day
  cases.forEach(c => {
    const created = new Date(c.createdAt)
    if (created >= startDate && created <= now) {
      const dayIndex = Math.floor((created.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000))
      if (dayIndex >= 0 && dayIndex < days) {
        timeline[dayIndex].casesCreated++
      }
    }
  })

  // Count documents uploaded per day
  documents.forEach(d => {
    const created = new Date(d.createdAt)
    if (created >= startDate && created <= now) {
      const dayIndex = Math.floor((created.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000))
      if (dayIndex >= 0 && dayIndex < days) {
        timeline[dayIndex].documentsUploaded++
      }
    }
  })

  // Count drafts generated per day
  drafts.forEach(d => {
    const created = new Date(d.createdAt)
    if (created >= startDate && created <= now) {
      const dayIndex = Math.floor((created.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000))
      if (dayIndex >= 0 && dayIndex < days) {
        timeline[dayIndex].draftsGenerated++
      }
    }
  })

  // Count chat messages per day
  messages.forEach(m => {
    const created = new Date(m.createdAt)
    if (created >= startDate && created <= now) {
      const dayIndex = Math.floor((created.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000))
      if (dayIndex >= 0 && dayIndex < days) {
        timeline[dayIndex].chatMessages++
      }
    }
  })

  return timeline
}

// Get upcoming deadlines
export function getUpcomingDeadlines(cases: Case[], days: number = 30): UpcomingDeadline[] {
  const now = new Date()
  const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)

  return cases
    .filter(c => c.deadline && new Date(c.deadline) >= now && new Date(c.deadline) <= futureDate)
    .map(c => ({
      caseId: c.id,
      caseTitle: c.title,
      deadline: new Date(c.deadline!),
      daysRemaining: Math.ceil((new Date(c.deadline!).getTime() - now.getTime()) / (24 * 60 * 60 * 1000)),
      priority: c.priority,
      status: c.status,
      practiceArea: c.practiceArea
    }))
    .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())
}

// Format currency
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value)
}

// Format large numbers (e.g., 1500 -> 1.5K)
export function formatNumber(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`
  } else if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`
  }
  return value.toString()
}

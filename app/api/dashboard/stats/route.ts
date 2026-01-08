import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { subMonths, startOfMonth, format } from 'date-fns'

export async function GET() {
    try {
        const now = new Date()
        const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

        // Get all cases with counts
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
            orderBy: { updatedAt: 'desc' }
        })

        // Calculate summary metrics
        const activeCases = cases.filter(c => c.status === 'ACTIVE').length
        const closedCases = cases.filter(c => c.status === 'CLOSED').length
        const atRiskCases = cases.filter(c => c.riskStatus === 'HIGH' || c.priority === 'CRITICAL').length
        const pendingDeadlines = cases.filter(c =>
            c.deadline && new Date(c.deadline) <= thirtyDaysFromNow && c.status !== 'CLOSED'
        ).length
        const totalCaseValue = cases
            .filter(c => c.status !== 'CLOSED')
            .reduce((sum, c) => sum + (c.caseValue || 0), 0)
        const resolutionRate = cases.length > 0
            ? Math.round((closedCases / cases.length) * 100)
            : 0

        // Status distribution for donut chart
        const statusCounts: Record<string, number> = {}
        cases.forEach(c => {
            statusCounts[c.status] = (statusCounts[c.status] || 0) + 1
        })
        const statusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
            status,
            count,
            color: getStatusColor(status)
        }))

        // Practice area distribution for bar chart
        const practiceAreaCounts: Record<string, number> = {}
        cases.forEach(c => {
            const area = c.practiceArea || 'Other'
            practiceAreaCounts[area] = (practiceAreaCounts[area] || 0) + 1
        })
        const practiceAreaDistribution = Object.entries(practiceAreaCounts).map(([area, count]) => ({
            practiceArea: formatPracticeArea(area),
            count,
            color: getPracticeAreaColor(area)
        }))

        // Case aging analysis
        const agingBuckets = [
            { label: '< 30 days', min: 0, max: 30, count: 0 },
            { label: '30-60 days', min: 30, max: 60, count: 0 },
            { label: '60-90 days', min: 60, max: 90, count: 0 },
            { label: '90+ days', min: 90, max: Infinity, count: 0 }
        ]

        cases.filter(c => c.status !== 'CLOSED').forEach(c => {
            const ageInDays = Math.floor((now.getTime() - new Date(c.createdAt).getTime()) / (1000 * 60 * 60 * 24))
            const bucket = agingBuckets.find(b => ageInDays >= b.min && ageInDays < b.max)
            if (bucket) bucket.count++
        })

        // Generate mock trend data for last 12 months
        const caseValueTrend = []
        for (let i = 11; i >= 0; i--) {
            const monthStart = startOfMonth(subMonths(now, i))
            const monthLabel = format(monthStart, 'MMM')
            // Simulate growing case values with some realism
            const baseValue = totalCaseValue > 0 ? totalCaseValue : 4500000
            const growthFactor = 1 + ((11 - i) * 0.05) // 5% growth per month
            const seasonalVar = Math.sin(i) * 0.1 // Seasonal variation

            caseValueTrend.push({
                month: monthLabel,
                value: Math.round(baseValue * (0.6 + (Math.random() * 0.2)) * growthFactor * (1 + seasonalVar))
            })
        }

        // Recent activity (from chat threads and drafts)
        const recentThreads = await prisma.chatThread.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                case: { select: { title: true } }
            }
        })

        const recentDrafts = await prisma.draft.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                case: { select: { title: true } }
            }
        })

        // Recent Activity
        const recentActivity = [
            ...recentThreads.map(t => ({
                id: t.id,
                type: 'chat' as const,
                description: `${t.type} session on "${t.case.title}"`,
                timestamp: t.createdAt
            })),
            ...recentDrafts.map(d => ({
                id: d.id,
                type: 'draft' as const,
                description: `Created draft "${d.title}"`,
                timestamp: d.createdAt
            }))
        ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, 8)

        // Mock Recent Documents (New Feature)
        const recentDocuments = [
            { id: '1', title: 'Merger Agreement v4.pdf', type: 'PDF', case: 'TechCorp Merger', date: subMonths(now, 0).toISOString(), size: '2.4 MB' },
            { id: '2', title: 'Q3 Financial Disclosures.xlsx', type: 'Excel', case: 'TechCorp Merger', date: subMonths(now, 0).toISOString(), size: '1.1 MB' },
            { id: '3', title: 'Settlement Proposal_Final.docx', type: 'Word', case: 'Smith Estate', date: subMonths(now, 0).toISOString(), size: '450 KB' },
            { id: '4', title: 'IP Disclosure Form.pdf', type: 'PDF', case: 'Patent #4402', date: subMonths(now, 1).toISOString(), size: '1.8 MB' }
        ]

        // Priority alerts
        const priorityAlerts = cases
            .filter(c => c.riskStatus === 'HIGH' || c.priority === 'CRITICAL' ||
                (c.deadline && new Date(c.deadline) <= new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)))
            .map(c => ({
                id: c.id,
                title: c.title,
                type: c.riskStatus === 'HIGH' ? 'risk' :
                    c.priority === 'CRITICAL' ? 'priority' : 'deadline',
                message: c.riskStatus === 'HIGH' ? 'High risk case requires attention' :
                    c.priority === 'CRITICAL' ? 'Critical priority case' :
                        `Deadline in ${Math.ceil((new Date(c.deadline!).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))} days`,
                severity: c.riskStatus === 'HIGH' || c.priority === 'CRITICAL' ? 'high' : 'medium'
            }))
            .slice(0, 5)

        return NextResponse.json({
            summary: {
                activeCases,
                closedCases,
                atRiskCases,
                pendingDeadlines,
                totalCaseValue,
                resolutionRate,
                totalDocuments: cases.reduce((sum, c) => sum + c._count.documents, 0),
                totalDrafts: cases.reduce((sum, c) => sum + c._count.drafts, 0),
                totalChats: cases.reduce((sum, c) => sum + c._count.chatThreads, 0)
            },
            statusDistribution,
            practiceAreaDistribution,
            agingAnalysis: agingBuckets.map(b => ({ label: b.label, count: b.count })),
            caseValueTrend,
            recentActivity,
            recentDocuments,
            priorityAlerts,
            cases: cases.map(c => ({
                id: c.id,
                title: c.title,
                description: c.description,
                status: c.status,
                priority: c.priority,
                practiceArea: c.practiceArea,
                caseValue: c.caseValue,
                deadline: c.deadline,
                riskStatus: c.riskStatus,
                createdAt: c.createdAt,
                updatedAt: c.updatedAt,
                _count: c._count
            }))
        })
    } catch (error) {
        console.error('Dashboard stats error:', error)
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        return NextResponse.json({ error: 'Failed to fetch dashboard stats', details: errorMessage }, { status: 500 })
    }
}

function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
        ACTIVE: '#10B981',
        CLOSED: '#6B7280',
        ON_HOLD: '#FBBF24',
        PENDING: '#EF4444'
    }
    return colors[status] || '#6B7280'
}

function getPracticeAreaColor(area: string): string {
    const colors: Record<string, string> = {
        SECURITIES: '#0EA5E9',
        CONTRACT: '#8B5CF6',
        IP: '#EC4899',
        EMPLOYMENT: '#F59E0B',
        COMPLIANCE: '#10B981',
        Other: '#6B7280'
    }
    return colors[area] || '#6B7280'
}

function formatPracticeArea(area: string): string {
    const labels: Record<string, string> = {
        SECURITIES: 'Securities',
        CONTRACT: 'Contract',
        IP: 'IP/Patent',
        EMPLOYMENT: 'Employment',
        COMPLIANCE: 'Compliance',
        Other: 'Other'
    }
    return labels[area] || area
}

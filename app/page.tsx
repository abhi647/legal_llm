'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  FileText, Plus, FolderOpen, MessageSquare, Edit, Command, TrendingUp,
  AlertTriangle, Clock, DollarSign, CheckCircle2, BarChart3, LayoutGrid, List, Menu,
  Search, Filter, SortAsc, Calendar, User, Building, Scale
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { MetricCard } from '@/components/shared/MetricCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { CaseCardSkeleton, MetricCardSkeleton } from '@/components/shared/LoadingSkeletons'
import { CommandMenu } from '@/components/shared/CommandMenu'
import { formatCurrency } from '@/lib/analytics'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDistanceToNow, format } from 'date-fns'

interface Case {
  id: string
  title: string
  description: string | null
  status: string
  priority: string
  practiceArea: string | null
  caseValue: number | null
  deadline: string | null
  riskStatus: string
  createdAt: string
  updatedAt: string
  _count: {
    documents: number
    drafts: number
    chatThreads: number
  }
}

interface AnalyticsData {
  totalCases: number
  activeCases: number
  closedCases: number
  totalCaseValue: number
  atRiskCases: number
  upcomingDeadlines: number
  documentCoverage: number
  resolutionRate: number
  statusDistribution: Array<{ status: string; count: number; value: number }>
  practiceAreaDistribution: Array<{ area: string; count: number; value: number }>
  riskDistribution: Array<{ risk: string; count: number }>
  topCasesByValue: Array<{
    id: string
    title: string
    value: number | null
    status: string
    practiceArea: string | null
  }>
  deadlinesList: Array<{
    caseId: string
    caseTitle: string
    deadline: string
    daysRemaining: number
    priority: string
    status: string
    practiceArea: string | null
  }>
}

interface TimelineData {
  timeline: Array<{
    date: string
    casesCreated: number
    documentsUploaded: number
    draftsGenerated: number
    chatMessages: number
  }>
}

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  CLOSED: 'bg-gray-100 text-gray-700',
  ON_HOLD: 'bg-amber-100 text-amber-700',
  PENDING: 'bg-red-100 text-red-700'
}

const PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: 'bg-red-100 text-red-700',
  HIGH: 'bg-orange-100 text-orange-700',
  MEDIUM: 'bg-blue-100 text-blue-700',
  LOW: 'bg-gray-100 text-gray-700'
}

export default function DashboardPage() {
  const router = useRouter()
  const [cases, setCases] = useState<Case[]>([])
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [timeline, setTimeline] = useState<TimelineData | null>(null)
  const [loading, setLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'recent' | 'value' | 'name'>('recent')

  const fetchStats = useCallback(async (showToast = false) => {
    try {
      if (showToast) setIsRefreshing(true)

      // Fetch cases
      const casesRes = await fetch('/api/cases')
      if (casesRes.ok) {
        const casesData = await casesRes.json()
        setCases(casesData)
      }

      // Fetch analytics
      const analyticsRes = await fetch('/api/analytics/overview')
      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json()
        setAnalytics(analyticsData)
      }

      // Fetch timeline
      const timelineRes = await fetch('/api/analytics/timeline?days=30')
      if (timelineRes.ok) {
        const timelineData = await timelineRes.json()
        setTimeline(timelineData)
      }

      if (showToast) toast.success('Dashboard refreshed')
    } catch (error) {
      toast.error('Failed to load dashboard')
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  async function createCase() {
    if (!title) {
      toast.error('Title is required')
      return
    }

    try {
      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
      })

      if (res.ok) {
        const newCase = await res.json()
        toast.success('Case created successfully')
        setDialogOpen(false)
        setTitle('')
        setDescription('')
        router.push(`/cases/${newCase.id}`)
      } else {
        toast.error('Failed to create case')
      }
    } catch (error) {
      toast.error('Failed to create case')
    }
  }

  // Filter and search cases
  const filteredCases = cases
    .filter(c => {
      // Apply filter
      if (activeFilter !== 'all') {
        if (activeFilter === 'active' && c.status !== 'ACTIVE') return false
        if (activeFilter === 'at-risk' && !(c.riskStatus === 'HIGH' || c.priority === 'CRITICAL')) return false
        if (activeFilter === 'closed' && c.status !== 'CLOSED') return false
      }

      // Apply search
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          c.title.toLowerCase().includes(query) ||
          (c.description && c.description.toLowerCase().includes(query)) ||
          (c.practiceArea && c.practiceArea.toLowerCase().includes(query))
        )
      }

      return true
    })
    .sort((a, b) => {
      // Apply sorting
      if (sortBy === 'recent') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      } else if (sortBy === 'value') {
        return (b.caseValue || 0) - (a.caseValue || 0)
      } else if (sortBy === 'name') {
        return a.title.localeCompare(b.title)
      }
      return 0
    })

  // Generate filters with counts
  const filters = [
    { label: 'All Cases', value: 'all', count: cases.length },
    { label: 'Active', value: 'active', count: analytics?.activeCases || 0 },
    { label: 'At-Risk', value: 'at-risk', count: analytics?.atRiskCases || 0 },
    { label: 'Closed', value: 'closed', count: analytics?.closedCases || 0 }
  ]

  const dateRange = `${format(new Date(), 'MMM d')} - Last 30 days`

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-6 py-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <MetricCardSkeleton key={i} />
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <CaseCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <CommandMenu
        cases={cases}
        onNewCase={() => setDialogOpen(true)}
      />

      {/* Dashboard Header */}
      <header className="border-b sticky top-0 z-10 glass bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 lg:px-6">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                <Image
                  src="/logo.svg"
                  alt="Legal Workspace"
                  width={180}
                  height={40}
                  className="h-8 w-auto"
                  priority
                />
              </div>
              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center gap-1">
                <Button variant="default" size="sm">
                  Cases
                </Button>
                <Button variant="ghost" size="sm" onClick={() => router.push('/sec-research')}>
                  SEC Research
                </Button>
              </nav>
              {/* Mobile Navigation Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild className="md:hidden">
                  <Button variant="outline" size="sm">
                    <Menu className="h-4 w-4 mr-2" />
                    Cases
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem className="font-medium">
                    Cases
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/sec-research')}>
                    SEC Research
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="hidden sm:flex"
                onClick={() => {}}
              >
                <Command className="mr-2 h-3 w-3" />
                <kbd className="text-xs">⌘K</kbd>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchStats(true)}
                disabled={isRefreshing}
              >
                <TrendingUp className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline ml-2">Refresh</span>
              </Button>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    <span className="hidden sm:inline">New Case</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Case</DialogTitle>
                    <DialogDescription>
                      Create a new legal case to organize documents and research
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Title</label>
                      <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Smith v. Jones"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Description (Optional)</label>
                      <Textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Brief description of the case..."
                        className="mt-1"
                        rows={3}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={createCase}>Create Case</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 lg:px-6 py-6">
        {/* Metrics Row - 6 Cards */}
        {analytics && (
          <section className="mb-8">
            <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
              <MetricCard
                title="Active Cases"
                value={analytics.activeCases}
                description={`of ${analytics.totalCases} total`}
                icon={FolderOpen}
                trend={{
                  value: analytics.activeCases > 0 ? `${Math.round((analytics.activeCases / analytics.totalCases) * 100)}%` : '0%',
                  positive: true
                }}
              />
              <MetricCard
                title="Total Case Value"
                value={formatCurrency(analytics.totalCaseValue)}
                description="across all matters"
                icon={DollarSign}
              />
              <MetricCard
                title="Document Coverage"
                value={`${analytics.documentCoverage}%`}
                description="text extracted"
                icon={FileText}
                trend={{
                  value: analytics.documentCoverage >= 80 ? 'good' : 'improve',
                  positive: analytics.documentCoverage >= 80
                }}
              />
              <MetricCard
                title="At-Risk Cases"
                value={analytics.atRiskCases}
                description="high risk status"
                icon={AlertTriangle}
                trend={{
                  value: analytics.atRiskCases > 0 ? 'attention' : 'none',
                  positive: analytics.atRiskCases === 0
                }}
              />
              <MetricCard
                title="Pending Deadlines"
                value={analytics.upcomingDeadlines}
                description="next 30 days"
                icon={Clock}
                trend={{
                  value: analytics.upcomingDeadlines > 0 ? 'upcoming' : 'clear',
                  positive: analytics.upcomingDeadlines === 0
                }}
              />
              <MetricCard
                title="Resolution Rate"
                value={`${analytics.resolutionRate}%`}
                description="cases closed"
                icon={BarChart3}
                trend={{
                  value: analytics.closedCases > 0 ? `${analytics.closedCases} resolved` : 'none',
                  positive: analytics.resolutionRate > 0
                }}
              />
            </div>
          </section>
        )}


        {/* Cases Section */}
        <section>
          <div className="flex flex-col gap-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold">Your Cases</h2>
                <p className="text-sm text-muted-foreground">
                  {filteredCases.length} {activeFilter === 'all' ? 'total' : activeFilter} {filteredCases.length === 1 ? 'case' : 'cases'}
                </p>
              </div>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    New Case
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Case</DialogTitle>
                    <DialogDescription>
                      Create a new legal case to organize documents and research
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Title</label>
                      <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Smith v. Jones"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Description (Optional)</label>
                      <Textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Brief description of the case..."
                        className="mt-1"
                        rows={3}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={createCase}>Create Case</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search cases by name, description, or practice area..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <Filter className="h-4 w-4" />
                      Filter
                      {activeFilter !== 'all' && (
                        <Badge variant="secondary" className="ml-1 px-1">1</Badge>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {filters.map((filter) => (
                      <DropdownMenuItem
                        key={filter.value}
                        onClick={() => setActiveFilter(filter.value)}
                        className={cn(
                          "justify-between",
                          activeFilter === filter.value && "bg-accent"
                        )}
                      >
                        <span>{filter.label}</span>
                        <Badge variant="secondary" className="ml-2">{filter.count}</Badge>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <SortAsc className="h-4 w-4" />
                      Sort
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => setSortBy('recent')}
                      className={cn(sortBy === 'recent' && "bg-accent")}
                    >
                      Most Recent
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setSortBy('value')}
                      className={cn(sortBy === 'value' && "bg-accent")}
                    >
                      Highest Value
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setSortBy('name')}
                      className={cn(sortBy === 'name' && "bg-accent")}
                    >
                      Alphabetical
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <div className="flex bg-slate-100 p-1 rounded-lg dark:bg-slate-800">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn("h-8 w-8 p-0", viewMode === 'grid' && "bg-white shadow-sm dark:bg-slate-950")}
                    onClick={() => setViewMode('grid')}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn("h-8 w-8 p-0", viewMode === 'list' && "bg-white shadow-sm dark:bg-slate-950")}
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {filteredCases.length === 0 ? (
            <EmptyState
              icon={FolderOpen}
              title={activeFilter === 'all' ? 'No cases yet' : `No ${activeFilter} cases`}
              description={activeFilter === 'all'
                ? 'Create your first legal case to start organizing documents, generating drafts, and conducting research.'
                : `No cases match the "${activeFilter}" filter.`}
              action={activeFilter === 'all' ? {
                label: 'Create Your First Case',
                onClick: () => setDialogOpen(true)
              } : {
                label: 'View All Cases',
                onClick: () => setActiveFilter('all')
              }}
            />
          ) : (
            <>
              {viewMode === 'grid' ? (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {filteredCases.map((caseItem) => (
                    <Card
                      key={caseItem.id}
                      className="cursor-pointer pro-card pro-card-hover group overflow-hidden"
                      onClick={() => router.push(`/cases/${caseItem.id}`)}
                    >
                      <CardHeader className="pb-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 space-y-1">
                            <CardTitle className="line-clamp-2 text-lg leading-tight group-hover:text-primary transition-colors">
                              {caseItem.title}
                            </CardTitle>
                            {caseItem.practiceArea && (
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Scale className="h-3.5 w-3.5" />
                                {caseItem.practiceArea}
                              </div>
                            )}
                          </div>
                          <Badge className={cn("shrink-0", STATUS_COLORS[caseItem.status] || 'bg-gray-100')}>
                            {caseItem.status}
                          </Badge>
                        </div>

                        {caseItem.description && (
                          <CardDescription className="line-clamp-2 text-sm">
                            {caseItem.description}
                          </CardDescription>
                        )}
                      </CardHeader>

                      <CardContent className="space-y-4">
                        {/* Priority and Risk */}
                        <div className="flex flex-wrap gap-2">
                          <Badge className={PRIORITY_COLORS[caseItem.priority] || 'bg-gray-100'} variant="secondary">
                            {caseItem.priority} Priority
                          </Badge>
                          {caseItem.riskStatus === 'HIGH' && (
                            <Badge variant="destructive" className="text-xs">
                              <AlertTriangle className="mr-1 h-3 w-3" />
                              High Risk
                            </Badge>
                          )}
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-3 gap-3 py-3 border-y border-border/50">
                          <div className="text-center">
                            <div className="text-lg font-bold text-foreground">{caseItem._count.documents}</div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Documents</div>
                          </div>
                          <div className="text-center border-x border-border/50">
                            <div className="text-lg font-bold text-foreground">{caseItem._count.drafts}</div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Drafts</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-foreground">{caseItem._count.chatThreads}</div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Chats</div>
                          </div>
                        </div>

                        {/* Value and Deadline */}
                        <div className="flex items-center justify-between text-sm">
                          {caseItem.caseValue ? (
                            <div className="flex items-center gap-1.5 font-semibold text-green-600 dark:text-green-500">
                              <DollarSign className="h-4 w-4" />
                              {caseItem.caseValue.toLocaleString()}
                            </div>
                          ) : (
                            <div className="text-muted-foreground text-xs">No value set</div>
                          )}

                          {caseItem.deadline && (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Calendar className="h-3.5 w-3.5" />
                              Due {format(new Date(caseItem.deadline), 'MMM d, yyyy')}
                            </div>
                          )}
                        </div>

                        {/* Updated */}
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-2 border-t border-border/50">
                          <Clock className="h-3.5 w-3.5" />
                          Updated {formatDistanceToNow(new Date(caseItem.updatedAt), { addSuffix: true })}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Case Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Practice Area</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead className="text-right">Value</TableHead>
                        <TableHead className="text-right">Docs</TableHead>
                        <TableHead className="text-right">Updated</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCases.map((caseItem) => (
                        <TableRow
                          key={caseItem.id}
                          className="cursor-pointer"
                          onClick={() => router.push(`/cases/${caseItem.id}`)}
                        >
                          <TableCell className="font-medium">
                            {caseItem.title}
                            {caseItem.riskStatus === 'HIGH' && (
                              <Badge variant="destructive" className="ml-2 text-[10px] px-1 py-0 h-4">
                                RISK
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge className={STATUS_COLORS[caseItem.status] || 'bg-gray-100'} variant="outline">
                              {caseItem.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{caseItem.practiceArea || '-'}</TableCell>
                          <TableCell>
                            <Badge className={PRIORITY_COLORS[caseItem.priority] || 'bg-gray-100'} variant="secondary">
                              {caseItem.priority}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {caseItem.caseValue ? `$${caseItem.caseValue.toLocaleString()}` : '-'}
                          </TableCell>
                          <TableCell className="text-right">
                            {caseItem._count.documents}
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {formatDistanceToNow(new Date(caseItem.updatedAt))} ago
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  )
}

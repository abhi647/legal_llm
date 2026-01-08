'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Search, FileText, TrendingUp, Building2, Calendar, ExternalLink, Menu,
  Loader2, ChevronRight, Filter, X, Sparkles, ChevronDown, ChevronUp
} from 'lucide-react'
import { toast } from 'sonner'
import { formatDistanceToNow } from 'date-fns'

interface SECResult {
  title: string
  url: string
  snippet: string
  publishedDate?: string
}

export default function SECResearchPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFilingType, setSelectedFilingType] = useState<string>('')
  const [results, setResults] = useState<SECResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [companyInfo, setCompanyInfo] = useState<any>(null)
  const [analyzingIndex, setAnalyzingIndex] = useState<number | null>(null)
  const [analyses, setAnalyses] = useState<Record<number, string>>({})

  const filingTypes = [
    { value: '10-K', label: '10-K Annual Reports', color: 'bg-blue-100 text-blue-800' },
    { value: '10-Q', label: '10-Q Quarterly Reports', color: 'bg-green-100 text-green-800' },
    { value: '8-K', label: '8-K Current Reports', color: 'bg-purple-100 text-purple-800' },
    { value: 'DEF 14A', label: 'DEF 14A Proxy Statements', color: 'bg-amber-100 text-amber-800' },
    { value: 'S-1', label: 'S-1 Registration', color: 'bg-pink-100 text-pink-800' },
  ]

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a company name or ticker')
      return
    }

    setLoading(true)
    setSearched(true)
    setCompanyInfo(null)

    try {
      // Search for SEC filings
      const params = new URLSearchParams({
        q: searchQuery,
        limit: '10'
      })
      if (selectedFilingType) {
        params.append('type', selectedFilingType)
      }

      const response = await fetch(`/api/sec/search?${params}`)
      if (!response.ok) throw new Error('Search failed')

      const data = await response.json()
      setResults(data.results || [])

      // Get company info if available
      if (data.results && data.results.length > 0) {
        try {
          const companyResponse = await fetch(`/api/sec/company?name=${encodeURIComponent(searchQuery)}`)
          if (companyResponse.ok) {
            const companyData = await companyResponse.json()
            setCompanyInfo(companyData)
          }
        } catch (err) {
          console.log('Company info not available')
        }
      }

      if (data.results && data.results.length === 0) {
        toast.info('No results found. Try a different search term.')
      } else {
        toast.success(`Found ${data.results.length} results`)
      }
    } catch (error) {
      console.error('Search error:', error)
      toast.error('Failed to search SEC filings')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const handleAnalyze = async (result: SECResult, index: number) => {
    setAnalyzingIndex(index)
    try {
      const response = await fetch('/api/sec/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result)
      })

      if (!response.ok) throw new Error('Analysis failed')

      const data = await response.json()
      setAnalyses(prev => ({ ...prev, [index]: data.analysis }))
      toast.success('Analysis complete')
    } catch (error) {
      console.error('Analysis error:', error)
      toast.error('Failed to analyze filing')
    } finally {
      setAnalyzingIndex(null)
    }
  }

  const toggleAnalysis = (index: number) => {
    if (analyses[index]) {
      // Remove analysis to collapse
      const newAnalyses = { ...analyses }
      delete newAnalyses[index]
      setAnalyses(newAnalyses)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header with navigation */}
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
                <Button variant="ghost" size="sm" onClick={() => router.push('/')}>
                  Cases
                </Button>
                <Button variant="default" size="sm">
                  SEC Research
                </Button>
              </nav>
              {/* Mobile Navigation Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild className="md:hidden">
                  <Button variant="outline" size="sm">
                    <Menu className="h-4 w-4 mr-2" />
                    SEC Research
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onClick={() => router.push('/')}>
                    Cases
                  </DropdownMenuItem>
                  <DropdownMenuItem className="font-medium">
                    SEC Research
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 lg:px-6 py-8">
        {/* Hero Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">SEC Research</h2>
          <p className="text-muted-foreground">
            Powered by Exa AI - Search and analyze SEC filings with semantic search
          </p>
        </div>

        {/* Search Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Search SEC Filings</CardTitle>
            <CardDescription>
              Enter a company name, ticker symbol, or search query to find SEC documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="e.g., Tesla, AAPL, Microsoft litigation..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="pl-10"
                  />
                </div>
                <Button onClick={handleSearch} disabled={loading}>
                  {loading ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Searching</>
                  ) : (
                    <><Search className="mr-2 h-4 w-4" /> Search</>
                  )}
                </Button>
              </div>

              {/* Filing Type Filters */}
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Filter className="h-4 w-4" />
                  <span>Filter by type:</span>
                </div>
                {selectedFilingType && (
                  <Badge
                    variant="secondary"
                    className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
                    onClick={() => setSelectedFilingType('')}
                  >
                    {selectedFilingType}
                    <X className="ml-1 h-3 w-3" />
                  </Badge>
                )}
                {filingTypes
                  .filter(ft => ft.value !== selectedFilingType)
                  .map((type) => (
                    <Badge
                      key={type.value}
                      variant="outline"
                      className="cursor-pointer hover:bg-accent"
                      onClick={() => setSelectedFilingType(type.value)}
                    >
                      {type.label}
                    </Badge>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Company Info Card */}
        {companyInfo && (
          <Card className="mb-6 border-primary/20">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Building2 className="h-10 w-10 text-primary" />
                  <div>
                    <CardTitle className="text-2xl">{companyInfo.name}</CardTitle>
                    {companyInfo.ticker && (
                      <Badge variant="secondary" className="mt-1">
                        {companyInfo.ticker}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
            {companyInfo.description && (
              <CardContent>
                <p className="text-sm text-muted-foreground">{companyInfo.description}</p>
              </CardContent>
            )}
          </Card>
        )}

        {/* Results */}
        {searched && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">
                {results.length > 0 ? `${results.length} Results` : 'No Results'}
              </h3>
              {results.length > 0 && (
                <Badge variant="outline">{selectedFilingType || 'All Types'}</Badge>
              )}
            </div>

            {results.length === 0 && !loading ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground mb-2">No SEC filings found</p>
                  <p className="text-sm text-muted-foreground">
                    Try a different company name, ticker, or search term
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {results.map((result, index) => (
                  <Card key={index} className="pro-card pro-card-hover group">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <CardTitle className="text-base leading-tight group-hover:text-primary transition-colors line-clamp-2">
                            {result.title}
                          </CardTitle>
                          {result.publishedDate && (
                            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                              <Calendar className="h-3.5 w-3.5" />
                              {formatDistanceToNow(new Date(result.publishedDate), { addSuffix: true })}
                            </div>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="shrink-0"
                          onClick={() => window.open(result.url, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
                        {result.snippet}
                      </p>
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <a
                          href={result.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline flex items-center gap-1"
                        >
                          View on SEC.gov
                          <ChevronRight className="h-3 w-3" />
                        </a>
                        <div className="flex gap-2">
                          {analyses[index] && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleAnalysis(index)}
                              className="text-xs"
                            >
                              <ChevronUp className="h-3.5 w-3.5 mr-1" />
                              Hide Analysis
                            </Button>
                          )}
                          {!analyses[index] && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAnalyze(result, index)}
                              disabled={analyzingIndex === index}
                              className="text-xs"
                            >
                              {analyzingIndex === index ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                                  Analyzing
                                </>
                              ) : (
                                <>
                                  <Sparkles className="h-3.5 w-3.5 mr-1" />
                                  Analyze with AI
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* AI Analysis Section */}
                      {analyses[index] && (
                        <div className="mt-4 pt-4 border-t border-border">
                          <div className="flex items-center gap-2 mb-3">
                            <Sparkles className="h-4 w-4 text-primary" />
                            <h4 className="text-sm font-semibold">AI Analysis</h4>
                          </div>
                          <div className="prose prose-sm max-w-none text-sm text-muted-foreground bg-muted/30 rounded-lg p-4">
                            <div className="whitespace-pre-wrap">{analyses[index]}</div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Getting Started (only show when no search has been done) */}
        {!searched && (
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="pro-card">
              <CardHeader>
                <CardTitle className="text-base">Search by Company</CardTitle>
                <CardDescription>
                  Enter a company name or ticker symbol to find their SEC filings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Public company names (e.g., "Apple Inc")</p>
                  <p>• Stock ticker symbols (e.g., "AAPL")</p>
                  <p>• CIK numbers for precise matching</p>
                </div>
              </CardContent>
            </Card>

            <Card className="pro-card">
              <CardHeader>
                <CardTitle className="text-base">Filter by Filing Type</CardTitle>
                <CardDescription>
                  Narrow your search to specific SEC form types
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• <strong>10-K:</strong> Annual reports</p>
                  <p>• <strong>10-Q:</strong> Quarterly reports</p>
                  <p>• <strong>8-K:</strong> Current events</p>
                  <p>• <strong>DEF 14A:</strong> Proxy statements</p>
                </div>
              </CardContent>
            </Card>

            <Card className="pro-card">
              <CardHeader>
                <CardTitle className="text-base">Semantic Search</CardTitle>
                <CardDescription>
                  Powered by Exa AI for intelligent document discovery
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Natural language queries</p>
                  <p>• Context-aware results</p>
                  <p>• Related document suggestions</p>
                </div>
              </CardContent>
            </Card>

            <Card className="pro-card">
              <CardHeader>
                <CardTitle className="text-base">External Resources</CardTitle>
                <CardDescription>
                  Direct links to official SEC resources
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                    <a href="https://www.sec.gov/edgar/searchedgar/companysearch.html" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      SEC EDGAR Database
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                    <a href="https://www.sec.gov/forms" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      SEC Forms Guide
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}

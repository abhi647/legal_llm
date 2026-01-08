'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Search, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'

interface Source {
  title: string
  url: string
  snippet: string
  publishedDate?: string
}

interface ResearchResult {
  sources: Source[]
  analysis: string
}

interface Props {
  caseId: string
}

export function ResearchTab({ caseId }: Props) {
  const [company, setCompany] = useState('')
  const [question, setQuestion] = useState('')
  const [mode, setMode] = useState<'RESEARCH' | 'DEEP'>('RESEARCH')
  const [researching, setResearching] = useState(false)
  const [result, setResult] = useState<ResearchResult | null>(null)

  async function performResearch() {
    if (!company || !question) {
      toast.error('Please enter both company name and question')
      return
    }

    setResearching(true)

    try {
      const res = await fetch('/api/research/sec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId,
          company,
          question,
          mode
        })
      })

      if (res.ok) {
        const data = await res.json()
        setResult({
          sources: data.sources,
          analysis: data.analysis
        })
        toast.success('Research completed')
      } else {
        toast.error('Failed to perform research')
      }
    } catch (error) {
      toast.error('Failed to perform research')
    } finally {
      setResearching(false)
    }
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardTitle>SEC Research</CardTitle>
          <CardDescription>Research company filings and legal matters</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Company Name</label>
            <Input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g., Tesla, Apple, Microsoft"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Legal Question</label>
            <Textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., What are the ongoing litigation matters?"
              rows={4}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Research Mode</label>
            <div className="flex gap-2 mt-2">
              <Button
                variant={mode === 'RESEARCH' ? 'default' : 'outline'}
                onClick={() => setMode('RESEARCH')}
                className="flex-1"
              >
                Research
              </Button>
              <Button
                variant={mode === 'DEEP' ? 'default' : 'outline'}
                onClick={() => setMode('DEEP')}
                className="flex-1"
              >
                Deep Research
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {mode === 'RESEARCH'
                ? 'Fast research with top results'
                : 'Comprehensive multi-step research'}
            </p>
          </div>

          <Button
            onClick={performResearch}
            disabled={researching || !company || !question}
            className="w-full"
          >
            <Search className="mr-2 h-4 w-4" />
            {researching ? 'Researching...' : 'Start Research'}
          </Button>
        </CardContent>
      </Card>

      <Card className="col-span-2">
        <CardHeader>
          <CardTitle>Research Results</CardTitle>
          <CardDescription>Analysis and sources from SEC filings</CardDescription>
        </CardHeader>
        <CardContent>
          {result ? (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-3">Analysis</h3>
                <ScrollArea className="h-[300px] border rounded-lg p-4">
                  <div className="whitespace-pre-wrap">{result.analysis}</div>
                </ScrollArea>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-3">Sources ({result.sources.length})</h3>
                <div className="space-y-3">
                  {result.sources.map((source, idx) => (
                    <div key={idx} className="border rounded-lg p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{source.title}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {source.snippet}
                          </p>
                          {source.publishedDate && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Published: {new Date(source.publishedDate).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-shrink-0"
                        >
                          <Button size="sm" variant="outline">
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Search className="mx-auto h-12 w-12 mb-2" />
              <p>Enter a company and question to start research</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

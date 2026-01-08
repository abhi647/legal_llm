'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FileText, Copy } from 'lucide-react'
import { toast } from 'sonner'

interface Document {
  id: string
  filename: string
  extractedText: string | null
}

interface Draft {
  id: string
  title: string
  type: string
  content: string
  createdAt: string
}

interface Props {
  caseId: string
  documents: Document[]
  drafts: Draft[]
}

export function SummaryTab({ caseId, documents, drafts }: Props) {
  const [generating, setGenerating] = useState(false)
  const [summary, setSummary] = useState<Draft | null>(null)

  const hasExtractedDocs = documents.some(d => d.extractedText)
  const existingSummary = drafts.find(d => d.type === 'SUMMARY')

  async function generateSummary() {
    if (!hasExtractedDocs) {
      toast.error('Please upload documents with extracted text first')
      return
    }

    setGenerating(true)

    try {
      const res = await fetch('/api/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId,
          summaryType: 'COMPREHENSIVE',
          mode: 'RESEARCH'
        })
      })

      if (res.ok) {
        const draft = await res.json()
        setSummary(draft)
        toast.success('Summary generated successfully')
      } else {
        toast.error('Failed to generate summary')
      }
    } catch (error) {
      toast.error('Failed to generate summary')
    } finally {
      setGenerating(false)
    }
  }

  function copyToClipboard() {
    const content = summary || existingSummary
    if (content) {
      navigator.clipboard.writeText(content.content)
      toast.success('Copied to clipboard')
    }
  }

  const displaySummary = summary || existingSummary

  return (
    <div className="grid grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Generate Summary</CardTitle>
          <CardDescription>Comprehensive case analysis</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 text-sm">
            <p className="font-medium">Summary includes:</p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>Executive Summary</li>
              <li>Procedural Timeline</li>
              <li>Key Issues & Claims</li>
              <li>Risk Assessment</li>
            </ul>
          </div>

          <Button
            onClick={generateSummary}
            disabled={generating || !hasExtractedDocs}
            className="w-full"
          >
            {generating ? 'Generating...' : 'Generate Summary'}
          </Button>

          {!hasExtractedDocs && (
            <p className="text-sm text-destructive">
              Upload documents with extracted text to generate summary
            </p>
          )}

          {existingSummary && !summary && (
            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground mb-2">
                Last summary generated:
              </p>
              <p className="text-xs">
                {new Date(existingSummary.createdAt).toLocaleString()}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="col-span-2">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Case Summary</CardTitle>
              <CardDescription>Comprehensive analysis of your case</CardDescription>
            </div>
            {displaySummary && (
              <Button size="sm" variant="outline" onClick={copyToClipboard}>
                <Copy className="mr-2 h-4 w-4" />
                Copy
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {displaySummary ? (
            <ScrollArea className="h-[600px]">
              <div className="whitespace-pre-wrap">
                {displaySummary.content}
              </div>
            </ScrollArea>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="mx-auto h-12 w-12 mb-2" />
              <p>Generate a summary to see it here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

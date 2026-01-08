'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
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

export function DraftingTab({ caseId, documents, drafts }: Props) {
  const [draftType, setDraftType] = useState('MOTION_TO_DISMISS')
  const [instructions, setInstructions] = useState('')
  const [generating, setGenerating] = useState(false)
  const [generatedDraft, setGeneratedDraft] = useState<Draft | null>(null)

  const hasExtractedDocs = documents.some(d => d.extractedText)

  async function generateDraft() {
    if (!hasExtractedDocs) {
      toast.error('Please upload documents with extracted text first')
      return
    }

    setGenerating(true)

    try {
      const res = await fetch('/api/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId,
          draftType,
          instructions,
          mode: 'RESEARCH'
        })
      })

      if (res.ok) {
        const draft = await res.json()
        setGeneratedDraft(draft)
        toast.success('Draft generated successfully')
      } else {
        toast.error('Failed to generate draft')
      }
    } catch (error) {
      toast.error('Failed to generate draft')
    } finally {
      setGenerating(false)
    }
  }

  function copyToClipboard() {
    if (generatedDraft) {
      navigator.clipboard.writeText(generatedDraft.content)
      toast.success('Copied to clipboard')
    }
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Generate Draft</CardTitle>
          <CardDescription>Create legal documents based on your case files</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Draft Type</label>
            <Select value={draftType} onValueChange={setDraftType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MOTION_TO_DISMISS">Motion to Dismiss</SelectItem>
                <SelectItem value="OPPOSITION">Opposition Brief</SelectItem>
                <SelectItem value="MEMO">Legal Memorandum</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium">Additional Instructions (Optional)</label>
            <Textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="E.g., Focus on lack of subject matter jurisdiction..."
              rows={4}
            />
          </div>

          <Button
            onClick={generateDraft}
            disabled={generating || !hasExtractedDocs}
            className="w-full"
          >
            {generating ? 'Generating...' : 'Generate Draft'}
          </Button>

          {!hasExtractedDocs && (
            <p className="text-sm text-destructive">
              Upload documents with extracted text to generate drafts
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Generated Draft</CardTitle>
              <CardDescription>Review and copy your generated document</CardDescription>
            </div>
            {generatedDraft && (
              <Button size="sm" variant="outline" onClick={copyToClipboard}>
                <Copy className="mr-2 h-4 w-4" />
                Copy
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {generatedDraft ? (
            <ScrollArea className="h-[500px]">
              <div className="whitespace-pre-wrap font-mono text-sm">
                {generatedDraft.content}
              </div>
            </ScrollArea>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="mx-auto h-12 w-12 mb-2" />
              <p>Generate a draft to see it here</p>
            </div>
          )}
        </CardContent>
      </Card>

      {drafts.length > 0 && (
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Previous Drafts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {drafts.slice(0, 5).map((draft) => (
                <div key={draft.id} className="p-3 border rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{draft.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(draft.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setGeneratedDraft(draft)}
                    >
                      View
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

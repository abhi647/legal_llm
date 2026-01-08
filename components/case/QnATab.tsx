'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, FileText } from 'lucide-react'
import { toast } from 'sonner'

interface Document {
  id: string
  filename: string
  extractedText: string | null
}

interface Message {
  role: 'user' | 'assistant'
  content: string
  citations?: any[]
}

interface Props {
  caseId: string
  documents: Document[]
}

export function QnATab({ caseId, documents }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const hasExtractedDocs = documents.some(d => d.extractedText)

  async function sendMessage() {
    if (!input.trim()) return

    if (!hasExtractedDocs) {
      toast.error('Please upload documents with extracted text first')
      return
    }

    const userMessage: Message = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId,
          threadType: 'QNA',
          mode: 'RESEARCH',
          message: input
        })
      })

      if (res.ok) {
        const data = await res.json()
        const citations = data.message.citationsJson
          ? JSON.parse(data.message.citationsJson)
          : []

        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: data.message.content,
            citations
          }
        ])
      } else {
        toast.error('Failed to get response')
      }
    } catch (error) {
      toast.error('Failed to send message')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="h-[600px] md:h-[700px] flex flex-col overflow-hidden">
      <CardHeader className="flex-shrink-0">
        <CardTitle>Legal Q&A</CardTitle>
        <CardDescription>
          Ask legal questions. AI will analyze using IRAC framework based on your documents.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        <ScrollArea className="flex-1 p-4 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>Ask legal questions about your case</p>
              <p className="text-sm mt-2">
                Responses will use IRAC (Issue, Rule, Application, Conclusion) framework
              </p>
            </div>
          ) : (
            <div className="space-y-4 pb-4">
              {messages.map((msg, idx) => (
                <div key={idx}>
                  <div
                    className={`p-3 rounded-lg break-words overflow-hidden ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground ml-8 sm:ml-12'
                        : 'bg-muted mr-8 sm:mr-12'
                    }`}
                  >
                    <div className="prose prose-sm max-w-none dark:prose-invert overflow-hidden">
                      <div className="whitespace-pre-wrap break-words text-sm overflow-wrap-anywhere" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                        {msg.content}
                      </div>
                    </div>
                  </div>
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-2 ml-2">
                      <p className="text-xs font-medium mb-1">Citations:</p>
                      {msg.citations.map((citation, cidx) => (
                        <div key={cidx} className="text-xs text-muted-foreground mb-1">
                          <Badge variant="outline" className="mr-1">
                            <FileText className="h-3 w-3 mr-1" />
                            {citation.filename}
                          </Badge>
                          {citation.snippet}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="border-t p-4 bg-background">
          <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a legal question..."
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
            disabled={loading || !hasExtractedDocs}
            className="min-h-[60px] resize-none"
            rows={2}
          />
          <Button onClick={sendMessage} disabled={loading || !input.trim() || !hasExtractedDocs} size="lg">
            <Send className="h-4 w-4" />
          </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Press <kbd className="px-1 py-0.5 bg-muted rounded text-foreground">Shift + Enter</kbd> for new line
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

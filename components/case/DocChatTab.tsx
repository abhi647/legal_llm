'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, FileText, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/shared/EmptyState'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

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

export function DocChatTab({ caseId, documents }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const hasExtractedDocs = documents.some(d => d.extractedText)

  const suggestedQuestions = [
    "What are the key terms of this agreement?",
    "Summarize the main obligations",
    "What are the payment terms?",
    "Are there any termination clauses?"
  ]

  async function sendMessage() {
    if (!input.trim()) return

    if (!hasExtractedDocs) {
      toast.error('No documents available', {
        description: 'Please upload documents with extracted text first'
      })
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
          threadType: 'DOC_CHAT',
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

  function askSuggestion(question: string) {
    setInput(question)
  }

  return (
    <Card className="h-[600px] md:h-[700px] flex flex-col overflow-hidden">
      <CardHeader className="border-b flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Document Chat
            </CardTitle>
            <CardDescription>
              Ask questions about your case documents with AI-powered analysis
            </CardDescription>
          </div>
          {hasExtractedDocs && (
            <Badge variant="secondary" className="badge-success">
              {documents.filter(d => d.extractedText).length} docs ready
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        <ScrollArea className="flex-1 p-4 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center">
              {hasExtractedDocs ? (
                <div className="text-center max-w-md">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Start a conversation</h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Ask questions about your documents and get instant answers with citations
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {suggestedQuestions.map((q, idx) => (
                      <Badge
                        key={idx}
                        variant="outline"
                        className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                        onClick={() => askSuggestion(q)}
                      >
                        {q}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={FileText}
                  title="No documents available"
                  description="Upload and extract text from PDF documents to start chatting with AI about your case."
                />
              )}
            </div>
          ) : (
            <div className="space-y-4 pb-4">
              {messages.map((msg, idx) => (
                <div key={idx}>
                  <div
                    className={`flex gap-3 ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Sparkles className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    <div
                      className={`rounded-lg p-3 max-w-[85%] sm:max-w-[80%] break-words overflow-hidden ${
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <div className="prose prose-sm max-w-none dark:prose-invert overflow-hidden">
                        <div className="whitespace-pre-wrap break-words text-sm overflow-wrap-anywhere" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                          {msg.content}
                        </div>
                      </div>
                    </div>
                  </div>

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="ml-11 mt-2 flex flex-wrap gap-2">
                      {msg.citations.map((citation, cidx) => (
                        <Popover key={cidx}>
                          <PopoverTrigger>
                            <Badge variant="outline" className="cursor-pointer text-xs hover:bg-muted">
                              <FileText className="h-3 w-3 mr-1" />
                              {citation.filename}
                            </Badge>
                          </PopoverTrigger>
                          <PopoverContent className="w-80">
                            <div className="space-y-2">
                              <p className="font-medium text-sm">{citation.filename}</p>
                              <p className="text-xs text-muted-foreground">
                                Section {citation.chunkIndex + 1}
                              </p>
                              <p className="text-sm">{citation.snippet}</p>
                            </div>
                          </PopoverContent>
                        </Popover>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-primary" />
                  </div>
                  <div className="bg-muted rounded-lg p-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" />
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce animation-delay-200" />
                      <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce animation-delay-400" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        <div className="border-t p-4 bg-background">
          {messages.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {suggestedQuestions.slice(0, 2).map((q, idx) => (
                <Badge
                  key={idx}
                  variant="outline"
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors text-xs"
                  onClick={() => askSuggestion(q)}
                >
                  {q}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={hasExtractedDocs ? "Ask a question about your documents..." : "Upload documents to start chatting"}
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
            <Button
              onClick={sendMessage}
              disabled={loading || !input.trim() || !hasExtractedDocs}
              size="lg"
            >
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

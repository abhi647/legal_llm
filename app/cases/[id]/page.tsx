'use client'

import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { DocumentsTab } from '@/components/case/DocumentsTab'
import { DocChatTab } from '@/components/case/DocChatTab'
import { QnATab } from '@/components/case/QnATab'
import { DraftingTab } from '@/components/case/DraftingTab'
import { SummaryTab } from '@/components/case/SummaryTab'
import { ResearchTab } from '@/components/case/ResearchTab'

export default function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [caseData, setCaseData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCase()
  }, [id])

  async function fetchCase() {
    try {
      const res = await fetch(`/api/cases/${id}`)
      if (res.ok) {
        const data = await res.json()
        setCaseData(data)
      } else {
        toast.error('Failed to load case')
        router.push('/')
      }
    } catch (error) {
      toast.error('Failed to load case')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!caseData) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push('/')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{caseData.title}</h1>
              {caseData.description && (
                <p className="text-sm text-muted-foreground">{caseData.description}</p>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <Tabs defaultValue="documents" className="space-y-4">
          <TabsList>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="doc-chat">Doc Chat</TabsTrigger>
            <TabsTrigger value="qna">Q&A</TabsTrigger>
            <TabsTrigger value="drafting">Drafting</TabsTrigger>
            <TabsTrigger value="summary">Summarize</TabsTrigger>
            <TabsTrigger value="research">SEC Research</TabsTrigger>
          </TabsList>

          <TabsContent value="documents">
            <DocumentsTab caseId={id} documents={caseData.documents} onRefresh={fetchCase} />
          </TabsContent>

          <TabsContent value="doc-chat">
            <DocChatTab caseId={id} documents={caseData.documents} />
          </TabsContent>

          <TabsContent value="qna">
            <QnATab caseId={id} documents={caseData.documents} />
          </TabsContent>

          <TabsContent value="drafting">
            <DraftingTab caseId={id} documents={caseData.documents} drafts={caseData.drafts} />
          </TabsContent>

          <TabsContent value="summary">
            <SummaryTab caseId={id} documents={caseData.documents} drafts={caseData.drafts} />
          </TabsContent>

          <TabsContent value="research">
            <ResearchTab caseId={id} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText, Upload, RefreshCw, Download, MoreVertical } from 'lucide-react'
import { toast } from 'sonner'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { EmptyState } from '@/components/shared/EmptyState'
import { DocumentListSkeleton } from '@/components/shared/LoadingSkeletons'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatDistanceToNow } from 'date-fns'

interface Document {
  id: string
  filename: string
  extractedText: string | null
  createdAt: string
}

interface Props {
  caseId: string
  documents: Document[]
  onRefresh: () => void
}

export function DocumentsTab({ caseId, documents, onRefresh }: Props) {
  const [uploading, setUploading] = useState(false)
  const [extracting, setExtracting] = useState<string | null>(null)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.includes('pdf')) {
      toast.error('Invalid file type', {
        description: 'Please upload a PDF file'
      })
      return
    }

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch(`/api/cases/${caseId}/documents`, {
        method: 'POST',
        body: formData
      })

      if (res.ok) {
        toast.success('Document uploaded', {
          description: `${file.name} has been uploaded successfully`,
          action: {
            label: 'View',
            onClick: () => onRefresh()
          }
        })
        onRefresh()
      } else {
        toast.error('Upload failed', {
          description: 'There was an error uploading your document'
        })
      }
    } catch (error) {
      toast.error('Upload failed', {
        description: 'Network error occurred'
      })
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function reExtract(docId: string) {
    setExtracting(docId)
    try {
      const res = await fetch(`/api/cases/${caseId}/extract/${docId}`, {
        method: 'POST'
      })

      if (res.ok) {
        toast.success('Text extracted successfully')
        onRefresh()
      } else {
        toast.error('Extraction failed', {
          description: 'Could not extract text from PDF'
        })
      }
    } catch (error) {
      toast.error('Extraction failed')
    } finally {
      setExtracting(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>Documents</CardTitle>
            <CardDescription>
              Upload and manage PDF documents for this case
            </CardDescription>
          </div>
          <div>
            <input
              type="file"
              accept=".pdf"
              onChange={handleUpload}
              className="hidden"
              id="file-upload"
              disabled={uploading}
            />
            <label htmlFor="file-upload">
              <Button asChild disabled={uploading}>
                <span>
                  <Upload className="mr-2 h-4 w-4" />
                  {uploading ? 'Uploading...' : 'Upload PDF'}
                </span>
              </Button>
            </label>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {uploading ? (
          <DocumentListSkeleton />
        ) : documents.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No documents yet"
            description="Upload PDF documents to enable AI-powered analysis, chat, and drafting features."
            action={{
              label: 'Upload Your First Document',
              onClick: () => document.getElementById('file-upload')?.click()
            }}
          />
        ) : (
          <div className="space-y-2">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{doc.filename}</p>
                    <p className="text-xs text-muted-foreground">
                      Uploaded {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {extracting === doc.id ? (
                    <StatusBadge status="processing" size="sm" />
                  ) : doc.extractedText ? (
                    <StatusBadge status="success" label="Ready" size="sm" />
                  ) : (
                    <>
                      <StatusBadge status="error" label="Failed" size="sm" />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => reExtract(doc.id)}
                        disabled={extracting === doc.id}
                      >
                        <RefreshCw className="mr-1 h-3 w-3" />
                        Retry
                      </Button>
                    </>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <FileText className="mr-2 h-4 w-4" />
                        View Details
                      </DropdownMenuItem>
                      {!doc.extractedText && (
                        <DropdownMenuItem onClick={() => reExtract(doc.id)}>
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Re-extract Text
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

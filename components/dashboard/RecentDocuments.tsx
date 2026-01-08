'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, FileSpreadsheet, FileIcon, MoreHorizontal, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatDistanceToNow } from "date-fns"

interface Document {
    id: string
    title: string
    type: string
    case: string
    date: string
    size: string
}

interface RecentDocumentsProps {
    documents: Document[]
}

export function RecentDocuments({ documents }: RecentDocumentsProps) {
    const getFileIcon = (type: string) => {
        switch (type) {
            case 'PDF': return <FileText className="h-4 w-4 text-red-500" />
            case 'Excel': return <FileSpreadsheet className="h-4 w-4 text-green-500" />
            case 'Word': return <FileText className="h-4 w-4 text-blue-500" />
            default: return <FileIcon className="h-4 w-4 text-muted-foreground" />
        }
    }

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                    Recent Documents
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </CardTitle>
                <CardDescription>Files accessed or created recently</CardDescription>
            </CardHeader>
            <CardContent>
                {documents && documents.length > 0 ? (
                    <div className="space-y-4">
                        {documents.map((doc) => (
                            <div key={doc.id} className="flex items-center justify-between group">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-md bg-muted/50 group-hover:bg-muted transition-colors">
                                        {getFileIcon(doc.type)}
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium leading-none truncate max-w-[180px] sm:max-w-[200px]">
                                            {doc.title}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {doc.case} • {doc.size}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-muted-foreground hidden sm:inline">
                                        {formatDistanceToNow(new Date(doc.date), { addSuffix: true })}
                                    </span>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Download className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">
                        No recent documents
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

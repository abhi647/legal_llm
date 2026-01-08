import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { extractTextFromPDF } from '@/lib/pdf'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; docId: string }> }
) {
  try {
    const { docId } = await params

    // Get document
    const document = await prisma.document.findUnique({
      where: { id: docId }
    })

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    // Re-extract text
    try {
      const extractedText = await extractTextFromPDF(document.storagePath)

      // Update document
      const updated = await prisma.document.update({
        where: { id: docId },
        data: { extractedText }
      })

      return NextResponse.json(updated)
    } catch (error) {
      console.error('PDF extraction failed:', error)
      return NextResponse.json(
        { error: 'Failed to extract text from PDF' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Error re-extracting document:', error)
    return NextResponse.json({ error: 'Failed to re-extract document' }, { status: 500 })
  }
}

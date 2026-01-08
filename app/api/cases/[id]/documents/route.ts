import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { extractTextFromPDF } from '@/lib/pdf'
import formidable from 'formidable'
import fs from 'fs/promises'
import path from 'path'
import { Readable } from 'stream'

async function parseForm(request: NextRequest) {
  const form = formidable({ maxFileSize: 10 * 1024 * 1024 }) // 10MB

  // Convert Web Request to Node readable stream
  const chunks: Uint8Array[] = []
  const reader = request.body?.getReader()

  if (!reader) {
    throw new Error('No body')
  }

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
  }

  const buffer = Buffer.concat(chunks)
  const stream = Readable.from(buffer)

  return new Promise<{ fields: formidable.Fields; files: formidable.Files }>((resolve, reject) => {
    form.parse(stream as any, (err, fields, files) => {
      if (err) reject(err)
      else resolve({ fields, files })
    })
  })
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: caseId } = await params

    // Verify case exists
    const caseExists = await prisma.case.findUnique({ where: { id: caseId } })
    if (!caseExists) {
      return NextResponse.json({ error: 'Case not found' }, { status: 404 })
    }

    // Parse multipart form data
    const { files } = await parseForm(request)
    const file = Array.isArray(files.file) ? files.file[0] : files.file

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), 'data', 'uploads')
    await fs.mkdir(uploadsDir, { recursive: true })

    // Generate unique filename
    const timestamp = Date.now()
    const originalName = file.originalFilename || 'document.pdf'
    const filename = `${timestamp}-${originalName}`
    const storagePath = path.join(uploadsDir, filename)

    // Move file to uploads directory
    await fs.copyFile(file.filepath, storagePath)
    await fs.unlink(file.filepath) // Clean up temp file

    // Extract text from PDF
    let extractedText: string | null = null
    try {
      extractedText = await extractTextFromPDF(storagePath)
    } catch (error) {
      console.error('PDF extraction failed:', error)
      // Continue anyway, we'll store the file without extracted text
    }

    // Save document metadata to database
    const document = await prisma.document.create({
      data: {
        caseId,
        filename: originalName,
        mime: file.mimetype || 'application/pdf',
        storagePath,
        extractedText
      }
    })

    return NextResponse.json(document, { status: 201 })
  } catch (error) {
    console.error('Error uploading document:', error)
    return NextResponse.json({ error: 'Failed to upload document' }, { status: 500 })
  }
}

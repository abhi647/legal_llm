import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateTimeline } from '@/lib/analytics'

export async function GET(request: Request) {
  try {
    // Get query params
    const { searchParams } = new URL(request.url)
    const days = parseInt(searchParams.get('days') || '30', 10)

    // Fetch all cases
    const cases = await prisma.case.findMany()

    // Fetch all documents
    const documents = await prisma.document.findMany()

    // Fetch all drafts
    const drafts = await prisma.draft.findMany()

    // Fetch all chat messages
    const messages = await prisma.chatMessage.findMany()

    // Calculate timeline
    const timeline = calculateTimeline(cases, documents, drafts, messages, days)

    return NextResponse.json({ timeline })
  } catch (error) {
    console.error('Error fetching analytics timeline:', error)
    return NextResponse.json(
      { error: 'Failed to fetch timeline data' },
      { status: 500 }
    )
  }
}

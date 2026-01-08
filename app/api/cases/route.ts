import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const cases = await prisma.case.findMany({
      include: {
        documents: true,
        _count: {
          select: {
            documents: true,
            drafts: true,
            chatThreads: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(cases)
  } catch (error) {
    console.error('Error fetching cases:', error)
    return NextResponse.json({ error: 'Failed to fetch cases' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, workspaceId } = body

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    // Get or create default workspace
    let workspace
    if (workspaceId) {
      workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } })
    }

    if (!workspace) {
      workspace = await prisma.workspace.findFirst()
      if (!workspace) {
        workspace = await prisma.workspace.create({
          data: { name: 'Default Workspace' }
        })
      }
    }

    const newCase = await prisma.case.create({
      data: {
        title,
        description,
        workspaceId: workspace.id
      }
    })

    return NextResponse.json(newCase, { status: 201 })
  } catch (error) {
    console.error('Error creating case:', error)
    return NextResponse.json({ error: 'Failed to create case' }, { status: 500 })
  }
}

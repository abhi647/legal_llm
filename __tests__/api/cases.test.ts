import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { prisma } from '@/lib/prisma'

describe('Cases API', () => {
  let testWorkspaceId: string

  beforeEach(async () => {
    // Create test workspace
    const workspace = await prisma.workspace.create({
      data: { name: 'Test Workspace' }
    })
    testWorkspaceId = workspace.id
  })

  afterEach(async () => {
    // Clean up - delete in correct order to respect foreign keys
    await prisma.document.deleteMany({})
    await prisma.case.deleteMany({})
    await prisma.workspace.deleteMany({})
  })

  describe('Case Creation', () => {
    it('should create a case with valid data', async () => {
      const caseData = await prisma.case.create({
        data: {
          title: 'Test Case',
          description: 'Test Description',
          workspaceId: testWorkspaceId
        }
      })

      expect(caseData.id).toBeDefined()
      expect(caseData.title).toBe('Test Case')
      expect(caseData.description).toBe('Test Description')
    })

    it('should create a case without description', async () => {
      const caseData = await prisma.case.create({
        data: {
          title: 'Test Case',
          workspaceId: testWorkspaceId
        }
      })

      expect(caseData.id).toBeDefined()
      expect(caseData.description).toBeNull()
    })
  })

  describe('Case Retrieval', () => {
    it('should fetch all cases', async () => {
      await prisma.case.createMany({
        data: [
          { title: 'Case 1', workspaceId: testWorkspaceId },
          { title: 'Case 2', workspaceId: testWorkspaceId }
        ]
      })

      const cases = await prisma.case.findMany()

      expect(cases.length).toBe(2)
    })

    it('should fetch case with documents', async () => {
      const caseData = await prisma.case.create({
        data: {
          title: 'Test Case',
          workspaceId: testWorkspaceId,
          documents: {
            create: [
              {
                filename: 'doc1.pdf',
                mime: 'application/pdf',
                storagePath: '/tmp/doc1.pdf',
                extractedText: 'Sample text'
              }
            ]
          }
        },
        include: {
          documents: true
        }
      })

      expect(caseData.documents.length).toBe(1)
      expect(caseData.documents[0].filename).toBe('doc1.pdf')
    })
  })
})

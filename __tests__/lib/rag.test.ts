import { describe, it, expect } from 'vitest'
import { chunkText, retrieveTopK, formatContextForLLM, extractCitations } from '@/lib/rag'

describe('RAG Utilities', () => {
  describe('chunkText', () => {
    it('should chunk text correctly with default size and overlap', () => {
      const text = 'a'.repeat(2500)
      const chunks = chunkText(text, 1000, 200)

      expect(chunks.length).toBeGreaterThan(2)
      expect(chunks[0].length).toBe(1000)
      expect(chunks[chunks.length - 1].length).toBeLessThanOrEqual(1000)
    })

    it('should handle text shorter than chunk size', () => {
      const text = 'Short text'
      const chunks = chunkText(text, 1000, 200)

      expect(chunks.length).toBe(1)
      expect(chunks[0]).toBe(text)
    })

    it('should create overlapping chunks', () => {
      const text = 'abcdefghijklmnopqrstuvwxyz'
      const chunks = chunkText(text, 10, 3)

      // Check that there's overlap between consecutive chunks
      expect(chunks.length).toBeGreaterThan(1)
      for (let i = 0; i < chunks.length - 1; i++) {
        const chunk1End = chunks[i].slice(-3)
        const chunk2Start = chunks[i + 1].slice(0, 3)
        // There should be some overlap
        expect(chunks[i + 1]).toContain(chunk1End.charAt(0))
      }
    })
  })

  describe('retrieveTopK', () => {
    it('should retrieve top-k relevant chunks', () => {
      const documents = [
        {
          id: '1',
          filename: 'doc1.pdf',
          extractedText: 'This document discusses contract law and breach of contract. The plaintiff alleges breach.'
        },
        {
          id: '2',
          filename: 'doc2.pdf',
          extractedText: 'This document covers employment law and wrongful termination claims.'
        }
      ]

      const query = 'contract breach plaintiff'
      const results = retrieveTopK(query, documents, 2)

      expect(results.length).toBeGreaterThan(0)
      expect(results[0].docId).toBe('1') // Should rank doc1 higher for contract query
      expect(results[0].score).toBeGreaterThan(0)
    })

    it('should handle documents without extracted text', () => {
      const documents = [
        { id: '1', filename: 'doc1.pdf', extractedText: null },
        { id: '2', filename: 'doc2.pdf', extractedText: 'Some text here' }
      ]

      const results = retrieveTopK('query', documents, 5)

      expect(results.length).toBeGreaterThan(0)
      expect(results.every(r => r.docId === '2')).toBe(true)
    })

    it('should limit results to k', () => {
      const documents = [
        { id: '1', filename: 'doc1.pdf', extractedText: 'a'.repeat(5000) }
      ]

      const results = retrieveTopK('a', documents, 3)

      expect(results.length).toBeLessThanOrEqual(3)
    })
  })

  describe('formatContextForLLM', () => {
    it('should format chunks with document and section info', () => {
      const chunks = [
        {
          docId: '1',
          filename: 'contract.pdf',
          chunkIndex: 0,
          text: 'Sample contract text'
        },
        {
          docId: '2',
          filename: 'memo.pdf',
          chunkIndex: 1,
          text: 'Legal memo content'
        }
      ]

      const formatted = formatContextForLLM(chunks)

      expect(formatted).toContain('Document 1: contract.pdf')
      expect(formatted).toContain('Section 1')
      expect(formatted).toContain('Sample contract text')
      expect(formatted).toContain('Document 2: memo.pdf')
      expect(formatted).toContain('Section 2')
    })
  })

  describe('extractCitations', () => {
    it('should extract citations with snippets', () => {
      const chunks = [
        {
          docId: '1',
          filename: 'doc.pdf',
          chunkIndex: 0,
          text: 'This is a long piece of text that should be truncated in the snippet. '.repeat(10)
        }
      ]

      const citations = extractCitations(chunks)

      expect(citations.length).toBe(1)
      expect(citations[0].docId).toBe('1')
      expect(citations[0].filename).toBe('doc.pdf')
      expect(citations[0].chunkIndex).toBe(0)
      expect(citations[0].snippet.length).toBeLessThanOrEqual(203) // 200 + '...'
      expect(citations[0].snippet).toContain('...')
    })
  })
})

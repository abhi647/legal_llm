export interface Chunk {
  docId: string
  filename: string
  chunkIndex: number
  text: string
  score?: number
}

export interface Citation {
  docId: string
  filename: string
  chunkIndex: number
  snippet: string
}

// Chunk text with overlap
export function chunkText(text: string, chunkSize = 1000, overlap = 200): string[] {
  const chunks: string[] = []
  let start = 0

  while (start < text.length) {
    const end = start + chunkSize
    chunks.push(text.slice(start, end))
    start = end - overlap
  }

  return chunks
}

// Simple keyword-based scoring (TF-IDF style)
function calculateScore(query: string, text: string): number {
  const queryTokens = query.toLowerCase().split(/\s+/)
  const textLower = text.toLowerCase()
  let score = 0

  for (const token of queryTokens) {
    if (token.length < 3) continue
    const regex = new RegExp(token, 'gi')
    const matches = textLower.match(regex)
    score += matches ? matches.length : 0
  }

  return score
}

// Retrieve top-k relevant chunks
export function retrieveTopK(
  query: string,
  documents: Array<{ id: string; filename: string; extractedText: string | null }>,
  k = 5
): Chunk[] {
  const allChunks: Chunk[] = []

  for (const doc of documents) {
    if (!doc.extractedText) continue

    const chunks = chunkText(doc.extractedText)
    for (let i = 0; i < chunks.length; i++) {
      allChunks.push({
        docId: doc.id,
        filename: doc.filename,
        chunkIndex: i,
        text: chunks[i],
        score: calculateScore(query, chunks[i])
      })
    }
  }

  // Sort by score and return top k
  return allChunks
    .sort((a, b) => (b.score || 0) - (a.score || 0))
    .slice(0, k)
}

// Format chunks as context for LLM
export function formatContextForLLM(chunks: Chunk[]): string {
  return chunks
    .map((chunk, idx) =>
      `[Document ${idx + 1}: ${chunk.filename}, Section ${chunk.chunkIndex + 1}]\n${chunk.text}`
    )
    .join('\n\n---\n\n')
}

// Extract citations from chunks
export function extractCitations(chunks: Chunk[]): Citation[] {
  return chunks.map(chunk => ({
    docId: chunk.docId,
    filename: chunk.filename,
    chunkIndex: chunk.chunkIndex,
    snippet: chunk.text.slice(0, 200) + (chunk.text.length > 200 ? '...' : '')
  }))
}

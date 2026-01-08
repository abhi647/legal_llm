import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { searchExa, deepResearch } from '@/lib/exa'
import { callClaude, SYSTEM_PROMPTS } from '@/lib/claude'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { caseId, company, question, mode } = body

    if (!caseId || !company || !question) {
      return NextResponse.json(
        { error: 'caseId, company, and question are required' },
        { status: 400 }
      )
    }

    // Perform search based on mode
    const searchResults = mode === 'DEEP'
      ? await deepResearch(company, question)
      : await searchExa(`${company} SEC filings ${question}`, mode)

    // Format sources for LLM
    const sourcesContext = searchResults.results
      .map((result, idx) =>
        `[Source ${idx + 1}]\nTitle: ${result.title}\nURL: ${result.url}\nContent: ${result.snippet}\n`
      )
      .join('\n---\n\n')

    // Build prompt
    const prompt = `Using ONLY the following SEC filing sources, answer this question about ${company}:\n\n"${question}"\n\n${sourcesContext}\n\nProvide a detailed analysis with specific citations to the source URLs. If the information is not in the sources, explicitly state that.`

    // Call Claude
    const response = await callClaude(
      [{ role: 'user', content: prompt }],
      SYSTEM_PROMPTS.RESEARCH
    )

    // Save research run
    const researchRun = await prisma.researchRun.create({
      data: {
        caseId,
        query: `${company}: ${question}`,
        mode: mode || 'RESEARCH',
        resultsJson: JSON.stringify({
          company,
          question,
          sources: searchResults.results,
          analysis: response.content
        })
      }
    })

    return NextResponse.json({
      id: researchRun.id,
      sources: searchResults.results,
      analysis: response.content
    })
  } catch (error) {
    console.error('Error in SEC research:', error)
    return NextResponse.json({ error: 'Failed to perform research' }, { status: 500 })
  }
}

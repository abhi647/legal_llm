import { NextRequest, NextResponse } from 'next/server'
import { callClaude, SYSTEM_PROMPTS } from '@/lib/claude'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, snippet, url, publishedDate } = body

    if (!title || !snippet) {
      return NextResponse.json(
        { error: 'Title and snippet are required' },
        { status: 400 }
      )
    }

    // Construct context for Claude
    const context = `
SEC Filing Information:
Title: ${title}
URL: ${url}
Published: ${publishedDate || 'Not available'}

Excerpt:
${snippet}
`

    const userMessage = `Analyze this SEC filing and provide:
1. Document Type & Purpose (what type of filing this is and why it was filed)
2. Key Topics & Issues (main subjects covered)
3. Risk Factors (any risks or concerns mentioned)
4. Material Events (significant events or disclosures)
5. Investor Implications (what investors should know)

Keep the analysis concise and cite the specific filing.`

    const response = await callClaude(
      [{ role: 'user', content: `${context}\n\n${userMessage}` }],
      SYSTEM_PROMPTS.RESEARCH
    )

    return NextResponse.json({ analysis: response.content })
  } catch (error) {
    console.error('SEC analysis error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze SEC filing' },
      { status: 500 }
    )
  }
}

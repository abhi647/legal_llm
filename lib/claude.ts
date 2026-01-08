import Anthropic from '@anthropic-ai/sdk'

const useMock = process.env.USE_MOCK_APIS === 'true' || !process.env.ANTHROPIC_API_KEY

const client = useMock ? null : new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export interface ClaudeMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface ClaudeResponse {
  content: string
}

// Mock response generator
function generateMockResponse(messages: ClaudeMessage[], systemPrompt?: string): string {
  const lastMessage = messages[messages.length - 1]
  const query = lastMessage.content.toLowerCase()

  if (query.includes('summary') || query.includes('summarize')) {
    return `## Executive Summary

Based on the provided documents, this case involves [key legal issues]. The main parties are [parties], and the dispute centers around [core dispute].

## Key Issues
1. Issue One: [description]
2. Issue Two: [description]

## Analysis
[Mock analysis based on documents]

[Citations: Document 1, Section 1]`
  }

  if (query.includes('motion to dismiss')) {
    return `# MOTION TO DISMISS

## I. INTRODUCTION
Defendant respectfully moves this Court to dismiss the Complaint pursuant to Rule 12(b)(6) for failure to state a claim.

## II. FACTUAL BACKGROUND
[Based on provided context]

## III. ARGUMENT
A. Standard of Review
[Legal standard]

B. Plaintiff Fails to State a Claim
[Arguments based on documents]

## IV. CONCLUSION
For the foregoing reasons, this Court should grant Defendant's Motion to Dismiss.

[Citations: Document 1, Sections 1-3]`
  }

  if (systemPrompt?.includes('SEC') || query.includes('sec') || query.includes('filing')) {
    return `Based on the provided sources, [Company Name] has disclosed the following relevant information:

1. **Risk Factors**: [Key risks from filings]
2. **Legal Proceedings**: [Litigation status]
3. **Regulatory Compliance**: [Compliance matters]

Sources:
- 10-K Filing 2024, Risk Factors section
- 8-K Filing regarding [event]

Note: This analysis is based on publicly available SEC filings.`
  }

  return `Based on the provided context, here is the analysis:

[Relevant points from the documents]

Key considerations:
1. [Point one]
2. [Point two]
3. [Point three]

[Citations: Document 1, Section 1; Document 2, Section 1]`
}

export async function callClaude(
  messages: ClaudeMessage[],
  systemPrompt?: string,
  model?: string
): Promise<ClaudeResponse> {
  if (useMock) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    return { content: generateMockResponse(messages, systemPrompt) }
  }

  try {
    const response = await client!.messages.create({
      model: model || process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      system: systemPrompt,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content
      }))
    })

    const content = response.content[0]
    return {
      content: content.type === 'text' ? content.text : ''
    }
  } catch (error) {
    console.error('Claude API error:', error)
    throw new Error('Failed to call Claude API')
  }
}

// System prompts for different use cases
export const SYSTEM_PROMPTS = {
  DOC_CHAT: `You are a legal assistant helping analyze case documents. Use ONLY the provided document context to answer questions. Cite specific documents and sections. If information is not in the provided context, explicitly state "This information is not available in the provided documents."`,

  QNA: `You are a legal expert providing analysis using the IRAC (Issue, Rule, Application, Conclusion) framework. Use ONLY the provided document context. Always cite your sources with document names and section numbers. If key information is missing from the documents, identify what additional documents or information would be needed.`,

  DRAFT: `You are a legal drafting assistant. Produce court-ready legal documents with proper structure and citations. Separate factual assertions (which must be supported by provided documents) from legal arguments. Use formal legal language and proper formatting. Cite sources for all factual claims.`,

  SUMMARY: `You are a legal analyst creating comprehensive case summaries. Organize information clearly with:
- Executive summary
- Procedural timeline
- Key issues and claims
- Risk assessment
Always cite source documents and sections.`,

  RESEARCH: `You are a corporate legal researcher analyzing SEC filings and public information. Use ONLY the provided source materials. Every factual claim must be cited with the specific source URL or filing reference. If information is uncertain or not found in sources, explicitly state this. Never fabricate filing information.`
}

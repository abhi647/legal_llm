import OpenAI from 'openai'

const useMock = process.env.USE_MOCK_APIS === 'true' || !process.env.OPENAI_API_KEY

const client = useMock ? null : new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export interface OpenAIMessage {
    role: 'user' | 'assistant' | 'system'
    content: string
}

export interface OpenAIResponse {
    content: string
}

// Mock response generator (Reusing logic for consistency)
function generateMockResponse(messages: OpenAIMessage[], systemPrompt?: string): string {
    const lastMessage = messages[messages.length - 1]
    const query = lastMessage.content.toLowerCase()

    if (query.includes('summary') || query.includes('summarize')) {
        return `## Executive Summary
(Mocked OpenAI Response based on request)
Based on the provided documents...`
    }
    return `(Mocked OpenAI Response)
Based on the provided context, here is the analysis:
...`
}

export async function callOpenAI(
    messages: OpenAIMessage[],
    systemPrompt?: string,
    model?: string
): Promise<OpenAIResponse> {
    if (useMock) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500))
        // Reuse specific mock logic if needed, or simple return.
        // For now returning simple mock.
        return { content: generateMockResponse(messages, systemPrompt) }
    }

    try {
        const formattedMessages = [
            ...(systemPrompt ? [{ role: 'system' as const, content: systemPrompt }] : []),
            ...messages
        ]

        const response = await client!.chat.completions.create({
            model: model || process.env.OPENAI_MODEL || 'gpt-4o',
            messages: formattedMessages,
            max_tokens: 4096
        })

        const content = response.choices[0].message.content
        return {
            content: content || ''
        }
    } catch (error) {
        console.error('OpenAI API error:', error)
        throw new Error('Failed to call OpenAI API')
    }
}

// Re-export SYSTEM_PROMPTS from a shared location or define here
// Ideally we keep them in a shared constants file, but for now duplicating or verifying claude.ts exports is fine.
// I'll redefine them here for completeness or import them if I refactor.
// I will redefine them to ensure independence.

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

import Exa from 'exa-js'

const useMock = process.env.USE_MOCK_APIS === 'true' || !process.env.EXA_API_KEY

export interface ExaResult {
  title: string
  url: string
  snippet: string
  publishedDate?: string
}

export interface ExaSearchResponse {
  results: ExaResult[]
}

// Mock search results
function generateMockResults(query: string, mode: string): ExaResult[] {
  const company = query.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/)?.[0] || 'Company'

  const baseResults: ExaResult[] = [
    {
      title: `${company} - Form 10-K Annual Report (2024)`,
      url: `https://www.sec.gov/cgi-bin/browse-edgar?company=${company.toLowerCase()}&type=10-K`,
      snippet: `Annual report for ${company} containing comprehensive financial statements, business operations, risk factors, and legal proceedings.`,
      publishedDate: '2024-03-15'
    },
    {
      title: `${company} - Form 10-Q Quarterly Report Q3 2024`,
      url: `https://www.sec.gov/cgi-bin/browse-edgar?company=${company.toLowerCase()}&type=10-Q`,
      snippet: `Quarterly financial results and updates on ongoing litigation, regulatory matters, and business risks.`,
      publishedDate: '2024-11-05'
    },
    {
      title: `${company} - Form 8-K Current Report`,
      url: `https://www.sec.gov/cgi-bin/browse-edgar?company=${company.toLowerCase()}&type=8-K`,
      snippet: `Current report disclosing material events including legal proceedings, regulatory investigations, and significant business changes.`,
      publishedDate: '2024-12-01'
    }
  ]

  if (mode === 'DEEP') {
    baseResults.push(
      {
        title: `${company} Proxy Statement (DEF 14A)`,
        url: `https://www.sec.gov/cgi-bin/browse-edgar?company=${company.toLowerCase()}&type=DEF14A`,
        snippet: `Proxy statement with information on executive compensation, corporate governance, and legal compliance matters.`,
        publishedDate: '2024-04-01'
      },
      {
        title: `${company} Risk Factors Analysis - Legal & Regulatory`,
        url: `https://sec.report/${company.toLowerCase()}/risk-factors`,
        snippet: `Detailed analysis of legal risks including pending litigation, regulatory compliance, intellectual property disputes, and potential liability exposures.`,
        publishedDate: '2024-03-15'
      }
    )
  }

  return baseResults
}

export async function searchExa(
  query: string,
  mode: 'RESEARCH' | 'DEEP' = 'RESEARCH'
): Promise<ExaSearchResponse> {
  if (useMock) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 700))
    return { results: generateMockResults(query, mode) }
  }

  try {
    const exa = new Exa(process.env.EXA_API_KEY!)
    const result = await exa.searchAndContents(
      query,
      {
        type: 'auto',
        numResults: mode === 'DEEP' ? 10 : 5,
        useAutoprompt: true,
        text: true
      }
    )

    return {
      results: result.results.map((r: any) => ({
        title: r.title,
        url: r.url,
        snippet: r.text || '',
        publishedDate: r.publishedDate
      }))
    }
  } catch (error) {
    console.error('Exa API error:', error)
    throw new Error('Failed to search with Exa API')
  }
}

export async function deepResearch(company: string, question: string): Promise<ExaSearchResponse> {
  // First search: broad query
  const query1 = `${company} SEC filings ${question}`
  const results1 = await searchExa(query1, 'DEEP')

  // Second search: specific filings
  const query2 = `${company} 10-K 10-Q 8-K legal proceedings litigation risk factors`
  const results2 = await searchExa(query2, 'DEEP')

  // Combine and deduplicate
  const allResults = [...results1.results, ...results2.results]
  const uniqueUrls = new Set<string>()
  const uniqueResults: ExaResult[] = []

  for (const result of allResults) {
    if (!uniqueUrls.has(result.url)) {
      uniqueUrls.add(result.url)
      uniqueResults.push(result)
    }
  }

  return { results: uniqueResults.slice(0, 10) }
}

/**
 * Search for specific SEC filing types
 */
export async function searchSECFilings(
  company: string,
  filingType?: string,
  options: { numResults?: number; startDate?: string; endDate?: string } = {}
): Promise<ExaSearchResponse> {
  if (useMock) {
    await new Promise(resolve => setTimeout(resolve, 700))
    const mockResults = generateMockResults(company, 'DEEP').filter(r =>
      !filingType || r.title.includes(filingType)
    )
    return { results: mockResults.slice(0, options.numResults || 10) }
  }

  try {
    const exa = new Exa(process.env.EXA_API_KEY!)
    const query = filingType
      ? `${company} SEC ${filingType} filing`
      : `${company} SEC filings 10-K 10-Q 8-K`

    const result = await exa.searchAndContents(query, {
      type: 'auto',
      numResults: options.numResults || 10,
      includeDomains: ['sec.gov'],
      useAutoprompt: true,
      text: { maxCharacters: 1000 },
      highlights: { numSentences: 3, highlightsPerUrl: 3 },
      startPublishedDate: options.startDate,
      endPublishedDate: options.endDate
    })

    return {
      results: result.results.map((r: any) => ({
        title: r.title,
        url: r.url,
        snippet: r.highlights?.join(' ') || r.text?.substring(0, 300) || '',
        publishedDate: r.publishedDate
      }))
    }
  } catch (error) {
    console.error('SEC filing search error:', error)
    throw new Error('Failed to search SEC filings')
  }
}

/**
 * Get company information and recent filings
 */
export async function getCompanyInfo(companyNameOrTicker: string): Promise<{
  name: string
  ticker?: string
  description?: string
  recentFilings: ExaResult[]
}> {
  if (useMock) {
    await new Promise(resolve => setTimeout(resolve, 700))
    return {
      name: companyNameOrTicker,
      ticker: companyNameOrTicker.toUpperCase(),
      description: `${companyNameOrTicker} is a publicly traded company with various SEC filings available for review.`,
      recentFilings: generateMockResults(companyNameOrTicker, 'DEEP')
    }
  }

  try {
    const exa = new Exa(process.env.EXA_API_KEY!)

    // Search for company information
    const companyQuery = `${companyNameOrTicker} company overview SEC`
    const companyResult = await exa.searchAndContents(companyQuery, {
      type: 'auto',
      numResults: 3,
      includeDomains: ['sec.gov'],
      useAutoprompt: true,
      highlights: { numSentences: 2, highlightsPerUrl: 2 }
    })

    // Search for recent filings
    const filingsResult = await searchSECFilings(companyNameOrTicker, undefined, { numResults: 5 })

    return {
      name: companyNameOrTicker,
      ticker: extractTicker(companyResult.results[0]?.title),
      description: companyResult.results[0]?.highlights?.[0] || companyResult.results[0]?.text?.substring(0, 200),
      recentFilings: filingsResult.results
    }
  } catch (error) {
    console.error('Company info error:', error)
    throw new Error('Failed to get company information')
  }
}

function extractTicker(title: string | undefined): string | undefined {
  if (!title) return undefined
  const match = title.match(/\(([A-Z]{1,5})\)/)
  return match ? match[1] : undefined
}

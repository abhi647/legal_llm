import { NextRequest, NextResponse } from 'next/server'
import { searchSECFilings } from '@/lib/exa'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')
    const filingType = searchParams.get('type')
    const numResults = parseInt(searchParams.get('limit') || '10')
    const startDate = searchParams.get('startDate') || undefined
    const endDate = searchParams.get('endDate') || undefined

    if (!query) {
      return NextResponse.json(
        { error: 'Query parameter is required' },
        { status: 400 }
      )
    }

    const results = await searchSECFilings(
      query,
      filingType || undefined,
      {
        numResults,
        startDate,
        endDate
      }
    )

    return NextResponse.json(results)
  } catch (error) {
    console.error('SEC search error:', error)
    return NextResponse.json(
      { error: 'Failed to search SEC filings' },
      { status: 500 }
    )
  }
}

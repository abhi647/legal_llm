import { NextRequest, NextResponse } from 'next/server'
import { getCompanyInfo } from '@/lib/exa'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const company = searchParams.get('name')

    if (!company) {
      return NextResponse.json(
        { error: 'Company name or ticker is required' },
        { status: 400 }
      )
    }

    const companyInfo = await getCompanyInfo(company)

    return NextResponse.json(companyInfo)
  } catch (error) {
    console.error('Company info error:', error)
    return NextResponse.json(
      { error: 'Failed to get company information' },
      { status: 500 }
    )
  }
}

'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { formatCurrency } from '@/lib/analytics'

interface CaseValueData {
  id: string
  title: string
  value: number | null
  status: string
  practiceArea: string | null
}

interface Props {
  data: CaseValueData[]
}

export function CaseValueChart({ data }: Props) {
  // Format data for chart
  const chartData = data
    .map(item => ({
      ...item,
      displayTitle: item.title.length > 25 ? item.title.substring(0, 25) + '...' : item.title,
      displayValue: item.value || 0
    }))
    .slice(0, 5)

  return (
    <Card className="chart-card">
      <CardHeader>
        <CardTitle>Top Cases by Value</CardTitle>
        <CardDescription>Highest value legal matters</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="horizontal"
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="displayValue"
                type="number"
                tickFormatter={(value) => formatCurrency(value).replace('$', '$').replace('.00', '')}
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis
                dataKey="displayTitle"
                type="category"
                width={150}
                stroke="hsl(var(--muted-foreground))"
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload
                    return (
                      <div className="bg-background border rounded-lg p-3 shadow-lg">
                        <p className="font-medium mb-1">{data.title}</p>
                        <p className="text-lg font-bold text-primary">
                          {formatCurrency(data.displayValue)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {data.practiceArea} • {data.status}
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar
                dataKey="displayValue"
                fill="hsl(142, 71%, 45%)"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

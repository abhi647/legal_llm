'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface PracticeAreaData {
  area: string
  count: number
  value: number
}

interface Props {
  data: PracticeAreaData[]
}

export function PracticeAreaChart({ data }: Props) {
  return (
    <Card className="chart-card">
      <CardHeader>
        <CardTitle>Practice Areas</CardTitle>
        <CardDescription>Cases by practice area</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="horizontal"
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="count"
                type="number"
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis
                dataKey="area"
                type="category"
                width={100}
                stroke="hsl(var(--muted-foreground))"
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-background border rounded-lg p-3 shadow-lg">
                        <p className="font-medium">{payload[0].payload.area}</p>
                        <p className="text-sm text-muted-foreground">
                          {payload[0].value} cases
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar
                dataKey="count"
                fill="hsl(199, 89%, 48%)"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

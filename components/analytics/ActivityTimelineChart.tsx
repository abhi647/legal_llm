'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'

interface TimelineData {
  date: string
  casesCreated: number
  documentsUploaded: number
  draftsGenerated: number
  chatMessages: number
}

interface Props {
  data: TimelineData[]
}

export function ActivityTimelineChart({ data }: Props) {
  return (
    <Card className="chart-card">
      <CardHeader>
        <CardTitle>Activity Timeline</CardTitle>
        <CardDescription>Daily activity over the last 30 days</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return format(date, 'MMM dd')
                }}
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload
                    return (
                      <div className="bg-background border rounded-lg p-3 shadow-lg">
                        <p className="font-medium mb-2">
                          {format(new Date(data.date), 'MMM dd, yyyy')}
                        </p>
                        {payload.map((entry, index) => (
                          <p key={index} className="text-sm" style={{ color: entry.color }}>
                            {entry.name}: {entry.value}
                          </p>
                        ))}
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="casesCreated"
                stroke="hsl(199, 89%, 48%)"
                name="Cases Created"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="documentsUploaded"
                stroke="hsl(142, 71%, 45%)"
                name="Documents"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="draftsGenerated"
                stroke="hsl(38, 92%, 50%)"
                name="Drafts"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

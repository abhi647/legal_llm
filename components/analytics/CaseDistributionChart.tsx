'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

interface StatusData {
  status: string
  count: number
  value: number
}

interface Props {
  data: StatusData[]
}

const STATUS_COLORS: Record<string, string> = {
  'Active': 'hsl(199, 89%, 48%)',      // Primary blue
  'Pending': 'hsl(38, 92%, 50%)',      // Amber/warning
  'On Hold': 'hsl(0, 0%, 60%)',        // Gray
  'Closed': 'hsl(142, 71%, 45%)'       // Green/success
}

export function CaseDistributionChart({ data }: Props) {
  return (
    <Card className="chart-card">
      <CardHeader>
        <CardTitle>Case Status Distribution</CardTitle>
        <CardDescription>Cases by current status</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data as any[]}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                dataKey="count"
                nameKey="status"
                label
                labelLine={false}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={STATUS_COLORS[entry.status] || 'hsl(var(--muted))'}
                  />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-background border rounded-lg p-3 shadow-lg">
                        <p className="font-medium">{payload[0].name}</p>
                        <p className="text-sm text-muted-foreground">
                          {payload[0].value} cases
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

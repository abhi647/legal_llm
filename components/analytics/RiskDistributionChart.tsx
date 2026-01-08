'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

interface RiskData {
  risk: string
  count: number
}

interface Props {
  data: RiskData[]
}

const RISK_COLORS: Record<string, string> = {
  'HIGH': 'hsl(0, 84%, 60%)',          // Red
  'MEDIUM': 'hsl(38, 92%, 50%)',       // Amber
  'NORMAL': 'hsl(199, 89%, 48%)',      // Blue
  'LOW': 'hsl(142, 71%, 45%)'          // Green
}

const RISK_LABELS: Record<string, string> = {
  'HIGH': 'High Risk',
  'MEDIUM': 'Medium Risk',
  'NORMAL': 'Normal',
  'LOW': 'Low Risk'
}

export function RiskDistributionChart({ data }: Props) {
  // Format data for display
  const formattedData = data.map(item => ({
    ...item,
    displayRisk: RISK_LABELS[item.risk] || item.risk
  }))

  return (
    <Card className="chart-card">
      <CardHeader>
        <CardTitle>Risk Distribution</CardTitle>
        <CardDescription>Cases by risk status</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={formattedData as any[]}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                dataKey="count"
                nameKey="displayRisk"
                label
                labelLine={false}
              >
                {formattedData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={RISK_COLORS[entry.risk] || 'hsl(var(--muted))'}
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

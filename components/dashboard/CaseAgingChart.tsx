'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

interface AgingData {
    label: string
    count: number
}

interface CaseAgingChartProps {
    data: AgingData[]
}

const chartConfig = {
    count: {
        label: "Cases"
    }
}

const AGING_COLORS = ['#10B981', '#0EA5E9', '#F59E0B', '#EF4444']

export function CaseAgingChart({ data }: CaseAgingChartProps) {
    // Map data to include color for simple cell mapping?
    // Actually we can just keep using index for color logic or pass it.

    return (
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tickMargin={8}
                />
                <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent />}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={50}>
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={`hsl(var(--chart-${(index % 5) + 1}))`} />
                    ))}
                </Bar>
            </BarChart>
        </ChartContainer>
    )
}

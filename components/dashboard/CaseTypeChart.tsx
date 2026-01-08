'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

interface PracticeAreaData {
    practiceArea: string
    count: number
    color: string
}

interface CaseTypeChartProps {
    data: PracticeAreaData[]
}

const chartConfig = {
    count: {
        label: "Cases"
    }
}

export function CaseTypeChart({ data }: CaseTypeChartProps) {
    // Standardize data for ChartContainer
    // We'll use the practiceArea as the nameKey potentially, or just map them.
    const formattedData = data.map((d, index) => ({
        ...d,
        label: d.practiceArea,
        fill: `hsl(var(--chart-${(index % 5) + 1}))`
    }))

    return (
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <BarChart data={formattedData} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
                <CartesianGrid horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis
                    type="category"
                    dataKey="practiceArea"
                    tickLine={false}
                    axisLine={false}
                    fontSize={13}
                    width={75}
                />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="line" />}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={32}>
                    {formattedData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                </Bar>
            </BarChart>
        </ChartContainer>
    )
}

'use client'

import { PieChart, Pie, Cell, Label } from 'recharts'
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

interface StatusData {
    status: string
    count: number
    color: string
}

interface CaseStatusChartProps {
    data: StatusData[]
}

const chartConfig = {
    ACTIVE: {
        label: "Active",
        color: "hsl(var(--chart-1))"
    },
    CLOSED: {
        label: "Closed",
        color: "hsl(var(--chart-4))"
    },
    ON_HOLD: {
        label: "On Hold",
        color: "hsl(var(--chart-3))"
    },
    PENDING: {
        label: "Pending",
        color: "hsl(var(--chart-2))"
    },
    count: {
        label: "Cases"
    }
} satisfies ChartConfig

export function CaseStatusChart({ data }: CaseStatusChartProps) {
    const total = data.reduce((sum, d) => sum + d.count, 0)

    const formattedData = data.map(d => ({
        ...d,
        status: d.status,
        count: d.count,
        fill: `var(--color-${d.status})`
    }))

    return (
        <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[300px]">
            <PieChart>
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                    data={formattedData}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={60}
                    strokeWidth={5}
                >
                    <Label
                        content={({ viewBox }) => {
                            if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                                return (
                                    <text
                                        x={viewBox.cx}
                                        y={viewBox.cy}
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                    >
                                        <tspan
                                            x={viewBox.cx}
                                            dy="-0.5em"
                                            className="fill-foreground text-3xl font-bold"
                                        >
                                            {total.toLocaleString()}
                                        </tspan>
                                        <tspan
                                            x={viewBox.cx}
                                            dy="1.25em"
                                            className="fill-muted-foreground text-xs"
                                        >
                                            Total Cases
                                        </tspan>
                                    </text>
                                )
                            }
                        }}
                    />
                </Pie>
            </PieChart>
        </ChartContainer>
    )
}

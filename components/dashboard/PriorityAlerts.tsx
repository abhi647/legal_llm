'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AlertTriangle, Clock, ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

interface PriorityAlert {
    id: string
    title: string
    type: 'risk' | 'priority' | 'deadline'
    message: string
    severity: 'high' | 'medium' | 'low'
    date: string // Added date field assumption
}

interface PriorityAlertsProps {
    alerts: PriorityAlert[]
}

export function PriorityAlerts({ alerts }: PriorityAlertsProps) {
    const router = useRouter()
    const highPriorityCount = alerts.filter(alert => alert.severity === 'high').length

    return (
        <Card className="h-full border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <div className="space-y-1">
                    <CardTitle className="text-base font-semibold">Priority Alerts</CardTitle>
                    <CardDescription>
                        {highPriorityCount} items require attention
                    </CardDescription>
                </div>
                <Badge variant="outline" className="font-mono">
                    {alerts.length}
                </Badge>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {alerts.map((alert) => (
                        <div
                            key={alert.id}
                            className="group flex flex-col space-y-2 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            onClick={() => router.push(`/cases/${alert.id}`)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    router.push(`/cases/${alert.id}`)
                                }
                            }}
                            tabIndex={0}
                            role="button"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <AlertTriangle className={cn(
                                            "h-4 w-4",
                                            alert.severity === 'high' ? "text-red-600 dark:text-red-400" :
                                                alert.severity === 'medium' ? "text-amber-600 dark:text-amber-400" :
                                                    "text-blue-600 dark:text-blue-400"
                                        )} />
                                        <h4 className="font-medium text-sm leading-none">{alert.title}</h4>
                                    </div>
                                    <p className="text-xs text-muted-foreground line-clamp-1 ml-6">
                                        {alert.message}
                                    </p>
                                </div>
                                <Badge variant="outline" className="shrink-0 text-[10px] uppercase tracking-wider">
                                    {alert.type}
                                </Badge>
                            </div>

                            <div className="flex items-center justify-between text-xs text-muted-foreground ml-6">
                                <span>Case ID: {alert.id}</span>
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center">
                                        <Clock className="mr-1 h-3 w-3" />
                                        {/* Fallback date if invalid, though interface says string */}
                                        {formatDistanceToNow(new Date(alert.date || new Date()), { addSuffix: true })}
                                    </div>
                                    <Button variant="ghost" size="sm" className="h-6 px-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                                        View
                                        <ArrowRight className="ml-1 h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {alerts.length === 0 && (
                        <div className="flex h-[200px] flex-col items-center justify-center gap-2 text-center text-muted-foreground">
                            <AlertTriangle className="h-8 w-8 opacity-20" />
                            <p>No active alerts</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}

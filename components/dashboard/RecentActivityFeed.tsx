'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { MessageSquare, FileText, Search, Clock, Inbox, Upload } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'

interface Activity {
    id: string
    type: 'chat' | 'draft' | 'research' | 'document'
    description: string
    timestamp: string | Date
}

interface RecentActivityFeedProps {
    activities: Activity[]
}

const ACTIVITY_CONFIG = {
    chat: {
        icon: MessageSquare,
        label: 'Chat',
        iconBg: 'bg-blue-100 dark:bg-blue-900/50',
        iconColor: 'text-blue-600 dark:text-blue-400',
        dotColor: 'bg-blue-500'
    },
    draft: {
        icon: FileText,
        label: 'Draft',
        iconBg: 'bg-purple-100 dark:bg-purple-900/50',
        iconColor: 'text-purple-600 dark:text-purple-400',
        dotColor: 'bg-purple-500'
    },
    research: {
        icon: Search,
        label: 'Research',
        iconBg: 'bg-green-100 dark:bg-green-900/50',
        iconColor: 'text-green-600 dark:text-green-400',
        dotColor: 'bg-green-500'
    },
    document: {
        icon: Upload,
        label: 'Document',
        iconBg: 'bg-amber-100 dark:bg-amber-900/50',
        iconColor: 'text-amber-600 dark:text-amber-400',
        dotColor: 'bg-amber-500'
    }
}

export function RecentActivityFeed({ activities }: RecentActivityFeedProps) {
    // Empty state
    if (activities.length === 0) {
        return (
            <Card className="h-full">
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg font-semibold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                        <Clock className="h-5 w-5 text-slate-500" />
                        Recent Activity
                    </CardTitle>
                    <CardDescription>
                        Latest actions across all cases
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
                            <Inbox className="h-8 w-8 text-slate-400 dark:text-slate-500" />
                        </div>
                        <p className="text-base font-semibold text-slate-600 dark:text-slate-400">
                            No Recent Activity
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-500 mt-1 max-w-[200px]">
                            Activity from your cases will appear here
                        </p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="h-full">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                    <Clock className="h-5 w-5 text-slate-500" />
                    Recent Activity
                </CardTitle>
                <CardDescription>
                    Latest actions across all cases
                </CardDescription>
            </CardHeader>

            <Separator className="mb-0" />

            <CardContent className="p-0">
                <ScrollArea className="h-[300px]">
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {activities.map((activity, index) => {
                            const config = ACTIVITY_CONFIG[activity.type]
                            const Icon = config.icon

                            return (
                                <div
                                    key={activity.id}
                                    className={cn(
                                        'flex items-start gap-4 p-4 transition-colors',
                                        'hover:bg-slate-50 dark:hover:bg-slate-900/50'
                                    )}
                                    style={{
                                        animationDelay: `${index * 50}ms`
                                    }}
                                >
                                    {/* Timeline indicator */}
                                    <div className="relative flex flex-col items-center">
                                        <div className={cn(
                                            'p-2.5 rounded-xl',
                                            config.iconBg
                                        )}>
                                            <Icon className={cn('h-4 w-4', config.iconColor)} />
                                        </div>
                                        {/* Connecting line for timeline effect */}
                                        {index < activities.length - 1 && (
                                            <div className="w-0.5 h-full bg-slate-200 dark:bg-slate-700 absolute top-12 left-1/2 -translate-x-1/2" />
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0 space-y-1">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                                                {activity.description}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={cn(
                                                'text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full',
                                                config.iconBg, config.iconColor
                                            )}>
                                                {config.label}
                                            </span>
                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    )
}

import { LucideIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

export type AlertSeverity = 'success' | 'warning' | 'danger' | 'info' | 'none'

interface MetricCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  trend?: {
    value: string
    positive: boolean
  }
  className?: string
  alertBadge?: {
    label: string
    severity: AlertSeverity
  }
  // Legacy alert prop
  alert?: {
    text: string
    severity: 'high' | 'medium' | 'low'
  }
  onClick?: () => void
  isClickable?: boolean
  isActive?: boolean
  format?: 'number' | 'currency' | 'percentage'
  suffix?: string
  valueClassName?: string
}

export function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  alertBadge,
  onClick,
  isClickable,
  format = 'number',
  className,
  alert,
  valueClassName
}: MetricCardProps) {

  // Format value based on type
  const formattedValue = format === 'currency' && typeof value === 'number'
    ? `$${value.toLocaleString()}`
    : format === 'percentage'
      ? `${value}%`
      : value.toLocaleString()

  // Handle legacy alert prop
  const activeAlert = alertBadge || (alert ? { label: alert.text, severity: 'danger' as const } : undefined)

  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-300 border-border shadow-sm hover:shadow-md hover:border-primary/20 bg-background",
        isClickable && "cursor-pointer group",
        className
      )}
      onClick={isClickable ? onClick : undefined}
      tabIndex={isClickable ? 0 : undefined}
      role={isClickable ? "button" : "article"}
      onKeyDown={(e) => {
        if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onClick?.()
        }
      }}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
          {title}
        </CardTitle>
        <div className={cn(
          "p-2 rounded-full transition-colors",
          isClickable ? "bg-muted group-hover:bg-primary/5 text-muted-foreground group-hover:text-primary" : "bg-muted/50 text-muted-foreground"
        )}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-baseline justify-between">
          <div className={cn("text-2xl font-bold tracking-tight text-foreground", valueClassName)}>
            {formattedValue}
          </div>
          {activeAlert && activeAlert.severity !== 'none' && (
            <Badge
              variant="outline"
              className={cn(
                "ml-2 text-[10px] font-medium border-current",
                activeAlert.severity === 'danger' ? "text-red-600 border-red-200 bg-red-50 dark:bg-red-950/20" :
                  activeAlert.severity === 'warning' ? "text-amber-600 border-amber-200 bg-amber-50 dark:bg-amber-950/20" :
                    "text-primary border-primary/20"
              )}
            >
              {activeAlert.label}
            </Badge>
          )}
        </div>

        <Separator className="bg-border/50" />

        <div className="flex items-center justify-between text-xs">
          <p className="text-muted-foreground line-clamp-1">
            {description}
          </p>

          {trend && (
            <div className={cn(
              "flex items-center font-medium",
              trend.positive ? "text-emerald-600" : "text-red-600"
            )}>
              {trend.positive ? (
                <ArrowUpRight className="mr-1 h-3 w-3" />
              ) : (
                <ArrowDownRight className="mr-1 h-3 w-3" />
              )}
              {trend.value}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

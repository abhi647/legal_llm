import { Badge } from '@/components/ui/badge'
import { CheckCircle2, Clock, AlertCircle, Loader2, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export type Status = 'success' | 'pending' | 'warning' | 'error' | 'processing'

interface StatusBadgeProps {
  status: Status
  label?: string
  size?: 'sm' | 'md'
}

const statusConfig = {
  success: {
    icon: CheckCircle2,
    label: 'Ready',
    className: 'badge-success'
  },
  pending: {
    icon: Clock,
    label: 'Pending',
    className: 'badge-warning'
  },
  warning: {
    icon: AlertCircle,
    label: 'Warning',
    className: 'badge-warning'
  },
  error: {
    icon: XCircle,
    label: 'Failed',
    className: 'badge-danger'
  },
  processing: {
    icon: Loader2,
    label: 'Processing',
    className: 'badge-info'
  }
}

export function StatusBadge({ status, label, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status]
  const Icon = config.icon
  const displayLabel = label || config.label

  return (
    <Badge
      variant="outline"
      className={cn(
        config.className,
        size === 'sm' && 'text-xs py-0 px-2'
      )}
    >
      <Icon className={cn(
        'mr-1',
        size === 'sm' ? 'h-3 w-3' : 'h-4 w-4',
        status === 'processing' && 'animate-spin'
      )} />
      {displayLabel}
    </Badge>
  )
}

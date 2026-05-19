import { cn } from '../../lib/cn'
import { STATUS_LABELS, STATUS_COLORS } from '../../lib/constants'
import type { SubscriptionStatus } from '../../types'

export function SubscriptionStatusBadge({ status }: { status: SubscriptionStatus }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', STATUS_COLORS[status])}>
      {STATUS_LABELS[status]}
    </span>
  )
}

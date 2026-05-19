import { Calendar, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { useUpcomingRenewals } from '../../hooks/useSubscriptions'
import { formatCurrency, formatRelativeDate } from '../../lib/formatters'
import { cn } from '../../lib/cn'

export function UpcomingRenewalsWidget() {
  const { data, isLoading } = useUpcomingRenewals(30)

  return (
    <Card padding="none">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-brand-600" />
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">Upcoming Renewals</h3>
        </div>
        <Link to="/subscriptions" className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1">
          View all <ArrowRight size={12} />
        </Link>
      </div>

      <div className="divide-y divide-gray-100 dark:divide-gray-700">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 space-y-1">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-3 w-16" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          ))
        ) : !data?.length ? (
          <div className="px-5 py-8 text-center text-sm text-gray-400">No upcoming renewals in 30 days</div>
        ) : (
          data.slice(0, 6).map(renewal => (
            <div key={renewal.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              {renewal.logoUrl ? (
                <img src={renewal.logoUrl} alt={renewal.name} className="h-8 w-8 rounded-lg object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
              ) : (
                <div
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ backgroundColor: renewal.categoryColor ?? '#6b7280' }}
                >
                  {renewal.name.charAt(0)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{renewal.name}</p>
                <p className={cn('text-xs', renewal.daysUntil <= 3 ? 'text-red-500 font-medium' : 'text-gray-400')}>
                  {formatRelativeDate(renewal.nextBillingDate)}
                </p>
              </div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                {formatCurrency(Number(renewal.amount), renewal.currencyCode)}
              </p>
            </div>
          ))
        )}
      </div>
    </Card>
  )
}

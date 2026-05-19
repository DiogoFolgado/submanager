import { Edit, Trash2, RotateCcw, XCircle, ChevronRight } from 'lucide-react'
import type { Subscription } from '../../types'
import { SubscriptionStatusBadge } from './SubscriptionStatusBadge'
import { BILLING_CYCLE_LABELS } from '../../lib/constants'
import { formatCurrency, formatDate } from '../../lib/formatters'
import { useUIStore } from '../../store/useUIStore'
import { useCancelSubscription, useReactivateSubscription, useDeleteSubscription } from '../../hooks/useSubscriptions'
import { Button } from '../ui/Button'
import { SkeletonRow } from '../ui/Skeleton'
import { EmptyState } from '../ui/EmptyState'
import { CreditCard } from 'lucide-react'

interface Props {
  subscriptions: Subscription[]
  loading?: boolean
}

export function SubscriptionTable({ subscriptions, loading }: Props) {
  const { openSubscriptionModal } = useUIStore()
  const cancel = useCancelSubscription()
  const reactivate = useReactivateSubscription()
  const remove = useDeleteSubscription()

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
      </div>
    )
  }

  if (!subscriptions.length) {
    return (
      <EmptyState
        icon={<CreditCard size={48} />}
        title="No subscriptions yet"
        description="Add your first subscription to start tracking your spending."
        action={{ label: 'Add Subscription', onClick: () => openSubscriptionModal() }}
      />
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Cycle</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Next Billing</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
          {subscriptions.map(sub => (
            <tr key={sub.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  {sub.logoUrl ? (
                    <img
                      src={sub.logoUrl}
                      alt={sub.name}
                      className="h-8 w-8 rounded-lg object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                    />
                  ) : (
                    <div
                      className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                      style={{ backgroundColor: sub.category?.color ?? '#6b7280' }}
                    >
                      {sub.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{sub.name}</p>
                    {sub.description && <p className="text-xs text-gray-400 truncate max-w-[180px]">{sub.description}</p>}
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">
                {formatCurrency(Number(sub.amount), sub.currencyCode)}
              </td>
              <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                {BILLING_CYCLE_LABELS[sub.billingCycle]}
              </td>
              <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                {formatDate(sub.nextBillingDate)}
              </td>
              <td className="px-4 py-3">
                <SubscriptionStatusBadge status={sub.status} />
              </td>
              <td className="px-4 py-3">
                {sub.category && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
                    <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: sub.category.color }} />
                    {sub.category.name}
                  </span>
                )}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openSubscriptionModal(sub.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors"
                    title="Edit"
                  >
                    <Edit size={14} />
                  </button>
                  {sub.status === 'cancelled' ? (
                    <button
                      onClick={() => reactivate.mutate(sub.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                      title="Reactivate"
                    >
                      <RotateCcw size={14} />
                    </button>
                  ) : (
                    <button
                      onClick={() => cancel.mutate({ id: sub.id })}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                      title="Cancel"
                    >
                      <XCircle size={14} />
                    </button>
                  )}
                  <button
                    onClick={() => { if (confirm('Remove this subscription?')) remove.mutate(sub.id) }}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

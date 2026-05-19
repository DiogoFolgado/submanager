import { AlertTriangle } from 'lucide-react'
import { SpendingSummaryCards } from '../components/dashboard/SpendingSummaryCards'
import { SpendingByCategoryChart } from '../components/dashboard/SpendingByCategoryChart'
import { MonthlyTrendChart } from '../components/dashboard/MonthlyTrendChart'
import { UpcomingRenewalsWidget } from '../components/dashboard/UpcomingRenewalsWidget'
import { Card } from '../components/ui/Card'
import { useSubscriptions } from '../hooks/useSubscriptions'
import { formatCurrency } from '../lib/formatters'

function DeadWeightWidget() {
  const { data } = useSubscriptions({ status: 'paused' })

  const deadWeight = (data ?? []).filter(s =>
    s.updatedAt &&
    (Date.now() - new Date(s.updatedAt).getTime()) > 60 * 24 * 60 * 60 * 1000
  )

  if (!deadWeight.length) return null

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle size={16} className="text-amber-500" />
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Consider Cancelling</h3>
        <span className="text-xs text-gray-400 ml-1">— paused 60+ days</span>
      </div>
      <div className="space-y-0 divide-y divide-gray-100 dark:divide-gray-700">
        {deadWeight.slice(0, 4).map(s => (
          <div key={s.id} className="flex items-center justify-between py-2.5">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{s.name}</p>
              <p className="text-xs text-gray-400">Paused for 60+ days — likely forgotten</p>
            </div>
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
              {formatCurrency(Number(s.amount), s.currencyCode)}/{s.billingCycle}
            </p>
          </div>
        ))}
      </div>
    </Card>
  )
}

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <SpendingSummaryCards />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyTrendChart />
        <SpendingByCategoryChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UpcomingRenewalsWidget />
        <DeadWeightWidget />
      </div>
    </div>
  )
}

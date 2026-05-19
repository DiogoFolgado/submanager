import { TrendingUp, CreditCard, PauseCircle, Zap } from 'lucide-react'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { useAnalyticsSummary } from '../../hooks/useAnalytics'
import { useSettingsStore } from '../../store/useSettingsStore'
import { formatCurrency } from '../../lib/formatters'

interface StatCardProps {
  label: string
  value: string
  sub?: string
  icon: React.ReactNode
  iconBg: string
}

function StatCard({ label, value, sub, icon, iconBg }: StatCardProps) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{sub}</p>}
        </div>
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
      </div>
    </Card>
  )
}

export function SpendingSummaryCards() {
  const { data, isLoading } = useAnalyticsSummary()
  const { displayCurrency } = useSettingsStore()

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
    )
  }

  const summary = data ?? { totalMonthly: 0, totalAnnual: 0, activeCount: 0, pausedCount: 0, trialCount: 0 }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        label="Monthly Spend"
        value={formatCurrency(summary.totalMonthly, displayCurrency)}
        sub="Active subscriptions"
        icon={<TrendingUp size={18} className="text-brand-600" />}
        iconBg="bg-brand-50 dark:bg-brand-900/20"
      />
      <StatCard
        label="Annual Spend"
        value={formatCurrency(summary.totalAnnual, displayCurrency)}
        sub="Projected"
        icon={<Zap size={18} className="text-amber-600" />}
        iconBg="bg-amber-50 dark:bg-amber-900/20"
      />
      <StatCard
        label="Active"
        value={String(summary.activeCount)}
        sub={summary.trialCount > 0 ? `+${summary.trialCount} trials` : 'subscriptions'}
        icon={<CreditCard size={18} className="text-emerald-600" />}
        iconBg="bg-emerald-50 dark:bg-emerald-900/20"
      />
      <StatCard
        label="Paused"
        value={String(summary.pausedCount)}
        sub="subscriptions"
        icon={<PauseCircle size={18} className="text-gray-500" />}
        iconBg="bg-gray-100 dark:bg-gray-700"
      />
    </div>
  )
}

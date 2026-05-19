import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { useMonthlyTrend } from '../../hooks/useAnalytics'
import { useSettingsStore } from '../../store/useSettingsStore'
import { formatCurrency } from '../../lib/formatters'

interface Props {
  months?: number
  showTitle?: boolean
}

export function MonthlyTrendChart({ months = 12, showTitle = true }: Props) {
  const { data, isLoading } = useMonthlyTrend(months)
  const { displayCurrency } = useSettingsStore()

  if (isLoading) {
    return (
      <Card>
        {showTitle && <Skeleton className="h-5 w-36 mb-4" />}
        <Skeleton className="h-64 w-full rounded-xl" />
      </Card>
    )
  }

  return (
    <Card>
      {showTitle && <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Monthly Spend Trend</h3>}
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data ?? []} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="brandGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3d68ff" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#3d68ff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
          <XAxis dataKey="monthLabel" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatCurrency(v, displayCurrency)}
            width={70}
          />
          <Tooltip
            formatter={(value: number) => [formatCurrency(value, displayCurrency), 'Monthly Spend']}
            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}
            labelStyle={{ fontWeight: 600 }}
          />
          <Area
            type="monotone"
            dataKey="totalMonthly"
            stroke="#3d68ff"
            strokeWidth={2}
            fill="url(#brandGrad)"
            dot={false}
            activeDot={{ r: 5, fill: '#3d68ff' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  )
}

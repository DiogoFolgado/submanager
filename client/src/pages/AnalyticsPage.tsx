import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { MonthlyTrendChart } from '../components/dashboard/MonthlyTrendChart'
import { Card } from '../components/ui/Card'
import { Skeleton } from '../components/ui/Skeleton'
import { useSpendingByCategory, useYearOverYear } from '../hooks/useAnalytics'
import { useSettingsStore } from '../store/useSettingsStore'
import { formatCurrency } from '../lib/formatters'

function YearOverYearChart() {
  const { data, isLoading } = useYearOverYear()
  const { displayCurrency } = useSettingsStore()
  const currentYear = new Date().getFullYear()

  if (isLoading) return (
    <Card>
      <Skeleton className="h-5 w-48 mb-4" />
      <Skeleton className="h-72 w-full rounded-xl" />
    </Card>
  )

  return (
    <Card>
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
        Year-over-Year Comparison
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data ?? []} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatCurrency(v, displayCurrency)}
            width={70}
          />
          <Tooltip
            formatter={(v: number, name: string) => [formatCurrency(v, displayCurrency), name]}
            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}
          />
          <Legend iconType="circle" iconSize={8} />
          <Bar dataKey="previousYear" name={String(currentYear - 1)} fill="#e5e7eb" radius={[4, 4, 0, 0]} />
          <Bar dataKey="currentYear" name={String(currentYear)} fill="#3d68ff" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  )
}

function CategoryBreakdownTable() {
  const { data, isLoading } = useSpendingByCategory()
  const { displayCurrency } = useSettingsStore()

  return (
    <Card padding="none">
      <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Category Breakdown</h3>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-700">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-3">
              <Skeleton className="h-3 w-3 rounded-full" />
              <Skeleton className="h-4 w-32" />
              <div className="flex-1" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))
        ) : (
          (data ?? []).map(cat => (
            <div key={cat.categoryId ?? 'uncategorized'} className="flex items-center gap-4 px-5 py-3">
              <span className="h-3 w-3 rounded-full flex-shrink-0" style={{ backgroundColor: cat.categoryColor }} />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex-1">{cat.categoryName}</span>
              <span className="text-xs text-gray-400">{cat.count} subs</span>
              <span className="text-sm text-gray-500 dark:text-gray-400 w-24 text-right">
                {formatCurrency(cat.monthlyAmount, displayCurrency)}/mo
              </span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white w-28 text-right">
                {formatCurrency(cat.annualAmount, displayCurrency)}/yr
              </span>
              <div className="w-16 text-right">
                <span className="text-xs font-medium text-brand-600 bg-brand-50 dark:bg-brand-900/20 px-1.5 py-0.5 rounded-full">
                  {cat.percentage}%
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  )
}

export function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <MonthlyTrendChart months={24} showTitle={false} />
      <YearOverYearChart />
      <CategoryBreakdownTable />
    </div>
  )
}

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Card } from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { useSpendingByCategory } from '../../hooks/useAnalytics'
import { useSettingsStore } from '../../store/useSettingsStore'
import { formatCurrency } from '../../lib/formatters'

export function SpendingByCategoryChart() {
  const { data, isLoading } = useSpendingByCategory()
  const { displayCurrency } = useSettingsStore()

  if (isLoading) {
    return (
      <Card>
        <Skeleton className="h-5 w-36 mb-4" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </Card>
    )
  }

  const chartData = (data ?? []).filter(d => d.monthlyAmount > 0)

  return (
    <Card>
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Spending by Category</h3>
      {chartData.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-gray-400 text-sm">No data yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
              dataKey="monthlyAmount"
              nameKey="categoryName"
            >
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.categoryColor} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => [formatCurrency(value, displayCurrency), 'Monthly']}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={(value) => <span className="text-xs text-gray-600 dark:text-gray-400">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Card>
  )
}

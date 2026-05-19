import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '../api/analytics'
import { useSettingsStore } from '../store/useSettingsStore'

export function useAnalyticsSummary() {
  const { displayCurrency } = useSettingsStore()
  return useQuery({
    queryKey: ['analytics', 'summary', displayCurrency],
    queryFn: () => analyticsApi.summary(displayCurrency),
  })
}

export function useSpendingByCategory() {
  const { displayCurrency } = useSettingsStore()
  return useQuery({
    queryKey: ['analytics', 'by-category', displayCurrency],
    queryFn: () => analyticsApi.byCategory(displayCurrency),
  })
}

export function useMonthlyTrend(months = 12) {
  const { displayCurrency } = useSettingsStore()
  return useQuery({
    queryKey: ['analytics', 'monthly-trend', displayCurrency, months],
    queryFn: () => analyticsApi.monthlyTrend(displayCurrency, months),
  })
}

export function useYearOverYear() {
  const { displayCurrency } = useSettingsStore()
  return useQuery({
    queryKey: ['analytics', 'year-over-year', displayCurrency],
    queryFn: () => analyticsApi.yearOverYear(displayCurrency),
  })
}

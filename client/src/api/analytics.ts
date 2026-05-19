import { api } from './client'
import type { AnalyticsSummary, CategorySpend, MonthlyTrendPoint, YearOverYearData } from '../types'

export const analyticsApi = {
  summary: (currency = 'USD') =>
    api.get<AnalyticsSummary>(`/analytics/summary?currency=${currency}`),
  byCategory: (currency = 'USD') =>
    api.get<CategorySpend[]>(`/analytics/by-category?currency=${currency}`),
  monthlyTrend: (currency = 'USD', months = 12) =>
    api.get<MonthlyTrendPoint[]>(`/analytics/monthly-trend?currency=${currency}&months=${months}`),
  yearOverYear: (currency = 'USD') =>
    api.get<YearOverYearData[]>(`/analytics/year-over-year?currency=${currency}`),
}

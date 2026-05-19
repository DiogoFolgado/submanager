import { api } from './client'
import type { Subscription, PriceHistory, UpcomingRenewal, TrialSubscription } from '../types'
import type { CreateSubscriptionInput, UpdateSubscriptionInput, SubscriptionFilters } from '@submanager/shared'

export interface PaginatedSubscriptions {
  data: Subscription[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export const subscriptionsApi = {
  getAll: (filters?: Partial<SubscriptionFilters>) => {
    const params = new URLSearchParams()
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') params.set(k, String(v))
      })
    }
    return api.get<Subscription[]>(`/subscriptions?${params}`)
  },
  getOne: (id: string) => api.get<Subscription>(`/subscriptions/${id}`),
  create: (data: CreateSubscriptionInput) => api.post<Subscription>('/subscriptions', data),
  update: (id: string, data: UpdateSubscriptionInput) => api.patch<Subscription>(`/subscriptions/${id}`, data),
  remove: (id: string) => api.delete<{ deleted: boolean }>(`/subscriptions/${id}`),
  cancel: (id: string, cancelledOn?: string) =>
    api.post<Subscription>(`/subscriptions/${id}/cancel`, { cancelled_on: cancelledOn }),
  reactivate: (id: string) => api.post<Subscription>(`/subscriptions/${id}/reactivate`),
  getPriceHistory: (id: string) => api.get<PriceHistory[]>(`/subscriptions/${id}/price-history`),
  getUpcoming: (days = 30) => api.get<UpcomingRenewal[]>(`/subscriptions/upcoming?days=${days}`),
  getTrials: () => api.get<TrialSubscription[]>('/subscriptions/trials'),
}

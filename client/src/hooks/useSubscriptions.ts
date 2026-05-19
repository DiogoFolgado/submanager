import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { subscriptionsApi } from '../api/subscriptions'
import type { SubscriptionFilters, CreateSubscriptionInput, UpdateSubscriptionInput } from '@submanager/shared'
import toast from 'react-hot-toast'

export function useSubscriptions(filters?: Partial<SubscriptionFilters>) {
  return useQuery({
    queryKey: ['subscriptions', filters],
    queryFn: () => subscriptionsApi.getAll(filters),
  })
}

export function useSubscription(id: string) {
  return useQuery({
    queryKey: ['subscriptions', id],
    queryFn: () => subscriptionsApi.getOne(id),
    enabled: !!id,
  })
}

export function useUpcomingRenewals(days = 30) {
  return useQuery({
    queryKey: ['subscriptions', 'upcoming', days],
    queryFn: () => subscriptionsApi.getUpcoming(days),
  })
}

export function useTrialSubscriptions() {
  return useQuery({
    queryKey: ['subscriptions', 'trials'],
    queryFn: () => subscriptionsApi.getTrials,
  })
}

export function usePriceHistory(id: string) {
  return useQuery({
    queryKey: ['price-history', id],
    queryFn: () => subscriptionsApi.getPriceHistory(id),
    enabled: !!id,
  })
}

export function useCreateSubscription() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateSubscriptionInput) => subscriptionsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subscriptions'] })
      qc.invalidateQueries({ queryKey: ['analytics'] })
      toast.success('Subscription added!')
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

export function useUpdateSubscription() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSubscriptionInput }) =>
      subscriptionsApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subscriptions'] })
      qc.invalidateQueries({ queryKey: ['analytics'] })
      toast.success('Subscription updated!')
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

export function useCancelSubscription() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, cancelledOn }: { id: string; cancelledOn?: string }) =>
      subscriptionsApi.cancel(id, cancelledOn),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subscriptions'] })
      qc.invalidateQueries({ queryKey: ['analytics'] })
      toast.success('Subscription cancelled')
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

export function useReactivateSubscription() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => subscriptionsApi.reactivate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subscriptions'] })
      qc.invalidateQueries({ queryKey: ['analytics'] })
      toast.success('Subscription reactivated!')
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

export function useDeleteSubscription() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => subscriptionsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subscriptions'] })
      qc.invalidateQueries({ queryKey: ['analytics'] })
      toast.success('Subscription removed')
    },
    onError: (err: Error) => toast.error(err.message),
  })
}

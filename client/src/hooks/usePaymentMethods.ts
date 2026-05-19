import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { paymentMethodsApi } from '../api/paymentMethods'
import type { CreatePaymentMethodInput, UpdatePaymentMethodInput } from '@submanager/shared'
import toast from 'react-hot-toast'

export function usePaymentMethods() {
  return useQuery({ queryKey: ['payment-methods'], queryFn: paymentMethodsApi.getAll })
}

export function useCreatePaymentMethod() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreatePaymentMethodInput) => paymentMethodsApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['payment-methods'] }); toast.success('Payment method added') },
    onError: (err: Error) => toast.error(err.message),
  })
}

export function useUpdatePaymentMethod() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePaymentMethodInput }) => paymentMethodsApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['payment-methods'] }); toast.success('Payment method updated') },
    onError: (err: Error) => toast.error(err.message),
  })
}

export function useDeletePaymentMethod() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => paymentMethodsApi.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['payment-methods'] }); toast.success('Payment method deleted') },
    onError: (err: Error) => toast.error(err.message),
  })
}

import { api } from './client'
import type { PaymentMethod } from '../types'
import type { CreatePaymentMethodInput, UpdatePaymentMethodInput } from '@submanager/shared'

export const paymentMethodsApi = {
  getAll: () => api.get<PaymentMethod[]>('/payment-methods'),
  create: (data: CreatePaymentMethodInput) => api.post<PaymentMethod>('/payment-methods', data),
  update: (id: string, data: UpdatePaymentMethodInput) => api.patch<PaymentMethod>(`/payment-methods/${id}`, data),
  remove: (id: string) => api.delete<{ deleted: boolean }>(`/payment-methods/${id}`),
}

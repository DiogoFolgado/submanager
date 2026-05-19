import { z } from 'zod'

export const paymentMethodTypeSchema = z.enum(['credit_card', 'debit_card', 'paypal', 'bank', 'crypto', 'other'])

export const createPaymentMethodSchema = z.object({
  name: z.string().min(1, 'Name is required').max(64),
  type: paymentMethodTypeSchema,
  lastFour: z.string().length(4).regex(/^\d{4}$/).optional().nullable(),
  expiryMonth: z.number().int().min(1).max(12).optional().nullable(),
  expiryYear: z.number().int().min(2024).max(2040).optional().nullable(),
  isActive: z.boolean().default(true),
})

export const updatePaymentMethodSchema = createPaymentMethodSchema.partial()

export type CreatePaymentMethodInput = z.infer<typeof createPaymentMethodSchema>
export type UpdatePaymentMethodInput = z.infer<typeof updatePaymentMethodSchema>

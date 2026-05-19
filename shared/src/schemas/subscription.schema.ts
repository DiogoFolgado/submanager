import { z } from 'zod'

export const billingCycleSchema = z.enum(['weekly', 'monthly', 'quarterly', 'annual', 'lifetime'])
export const subscriptionStatusSchema = z.enum(['active', 'paused', 'cancelled', 'trial'])

export const createSubscriptionSchema = z.object({
  name: z.string().min(1, 'Name is required').max(128),
  description: z.string().max(1000).optional().nullable(),
  websiteUrl: z.string().url('Must be a valid URL').optional().nullable().or(z.literal('')),
  categoryId: z.string().uuid().optional().nullable(),
  paymentMethodId: z.string().uuid().optional().nullable(),
  amount: z.number().positive('Amount must be positive'),
  currencyCode: z.string().length(3, 'Currency code must be 3 characters'),
  billingCycle: billingCycleSchema,
  nextBillingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD format'),
  billingDayOfMonth: z.number().int().min(1).max(31).optional().nullable(),
  status: subscriptionStatusSchema.default('active'),
  isTrial: z.boolean().default(false),
  trialEndDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  notifyDaysBefore: z.number().int().min(0).max(30).default(3),
  startedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
}).refine(
  (data) => !data.isTrial || data.trialEndDate,
  { message: 'Trial end date is required for trial subscriptions', path: ['trialEndDate'] }
)

export const updateSubscriptionSchema = createSubscriptionSchema.innerType().partial()

export const subscriptionFiltersSchema = z.object({
  status: subscriptionStatusSchema.optional(),
  categoryId: z.string().uuid().optional(),
  search: z.string().optional(),
  sort: z.enum(['name', 'amount', 'nextBillingDate', 'createdAt']).optional().default('nextBillingDate'),
  order: z.enum(['asc', 'desc']).optional().default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>
export type SubscriptionFilters = z.infer<typeof subscriptionFiltersSchema>

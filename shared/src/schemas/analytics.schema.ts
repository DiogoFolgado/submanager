import { z } from 'zod'

export const analyticsQuerySchema = z.object({
  currency: z.string().length(3).optional().default('USD'),
  months: z.coerce.number().int().min(1).max(24).optional().default(12),
})

export type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>

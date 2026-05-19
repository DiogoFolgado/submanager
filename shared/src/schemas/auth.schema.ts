import { z } from 'zod'

export const setupSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const loginSchema = z.object({
  password: z.string().min(1, 'Password is required'),
})

export type SetupInput = z.infer<typeof setupSchema>
export type LoginInput = z.infer<typeof loginSchema>

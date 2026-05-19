import type { Request, Response, NextFunction } from 'express'
import { ZodError } from 'zod'
import { fail } from '../lib/response'

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ZodError) {
    res.status(400).json(fail(err.errors[0]?.message ?? 'Validation error', 'VALIDATION_ERROR'))
    return
  }

  if (err instanceof Error) {
    const status = (err as Error & { status?: number }).status ?? 500
    res.status(status).json(fail(err.message, 'SERVER_ERROR'))
    return
  }

  res.status(500).json(fail('Internal server error', 'INTERNAL_ERROR'))
}

export function createError(message: string, status: number): Error & { status: number } {
  const err = new Error(message) as Error & { status: number }
  err.status = status
  return err
}

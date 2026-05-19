import type { Request, Response, NextFunction } from 'express'
import { createPaymentMethodSchema, updatePaymentMethodSchema } from '@submanager/shared'
import { db } from '../../config/database'
import { paymentMethods } from '../../db/schema'
import { eq, desc } from 'drizzle-orm'
import { ok } from '../../lib/response'
import { createError } from '../../middleware/errorHandler'

export async function getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rows = await db.select().from(paymentMethods).orderBy(desc(paymentMethods.createdAt))
    res.json(ok(rows))
  } catch (err) { next(err) }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = createPaymentMethodSchema.parse(req.body)
    const [row] = await db.insert(paymentMethods).values({
      name: data.name,
      type: data.type,
      lastFour: data.lastFour ?? null,
      expiryMonth: data.expiryMonth ?? null,
      expiryYear: data.expiryYear ?? null,
      isActive: data.isActive,
    }).returning()
    res.status(201).json(ok(row))
  } catch (err) { next(err) }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params
    const data = updatePaymentMethodSchema.parse(req.body)
    const [existing] = await db.select().from(paymentMethods).where(eq(paymentMethods.id, id))
    if (!existing) throw createError('Payment method not found', 404)

    const [updated] = await db.update(paymentMethods)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(paymentMethods.id, id))
      .returning()
    res.json(ok(updated))
  } catch (err) { next(err) }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params
    const [existing] = await db.select().from(paymentMethods).where(eq(paymentMethods.id, id))
    if (!existing) throw createError('Payment method not found', 404)
    await db.delete(paymentMethods).where(eq(paymentMethods.id, id))
    res.json(ok({ deleted: true }))
  } catch (err) { next(err) }
}

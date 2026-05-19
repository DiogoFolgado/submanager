import type { Request, Response, NextFunction } from 'express'
import { createCategorySchema, updateCategorySchema } from '@submanager/shared'
import { db } from '../../config/database'
import { categories } from '../../db/schema'
import { eq, asc } from 'drizzle-orm'
import { ok, fail } from '../../lib/response'
import { createError } from '../../middleware/errorHandler'

export async function getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rows = await db.select().from(categories).orderBy(asc(categories.sortOrder))
    res.json(ok(rows))
  } catch (err) { next(err) }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = createCategorySchema.parse(req.body)
    const [row] = await db.insert(categories).values({
      name: data.name,
      icon: data.icon ?? null,
      color: data.color,
      sortOrder: data.sortOrder ?? 0,
      isSystem: false,
    }).returning()
    res.status(201).json(ok(row))
  } catch (err) { next(err) }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params
    const data = updateCategorySchema.parse(req.body)

    const [existing] = await db.select().from(categories).where(eq(categories.id, id))
    if (!existing) throw createError('Category not found', 404)
    if (existing.isSystem) throw createError('Cannot modify system categories', 403)

    const [updated] = await db.update(categories).set(data).where(eq(categories.id, id)).returning()
    res.json(ok(updated))
  } catch (err) { next(err) }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params
    const [existing] = await db.select().from(categories).where(eq(categories.id, id))
    if (!existing) throw createError('Category not found', 404)
    if (existing.isSystem) throw createError('Cannot delete system categories', 403)

    await db.delete(categories).where(eq(categories.id, id))
    res.json(ok({ deleted: true }))
  } catch (err) { next(err) }
}

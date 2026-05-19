import type { Request, Response, NextFunction } from 'express'
import { db } from '../../config/database'
import { appConfig } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { ok, fail } from '../../lib/response'
import { hashPassword, verifyPassword } from '../../lib/password'
import { z } from 'zod'

export async function getSettings(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rows = await db.select().from(appConfig)
    const settings: Record<string, unknown> = {}
    for (const r of rows) {
      if (r.key !== 'password_hash') {
        settings[r.key] = r.value
      }
    }
    res.json(ok(settings))
  } catch (err) { next(err) }
}

export async function updateSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const allowed = ['display_currency', 'theme']
    const updates = req.body as Record<string, unknown>

    for (const key of Object.keys(updates)) {
      if (!allowed.includes(key)) continue
      await db.insert(appConfig)
        .values({ key, value: JSON.stringify(updates[key]), updatedAt: new Date() })
        .onConflictDoUpdate({ target: appConfig.key, set: { value: JSON.stringify(updates[key]), updatedAt: new Date() } })
    }

    res.json(ok({ updated: true }))
  } catch (err) { next(err) }
}

export async function changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const schema = z.object({ currentPassword: z.string(), newPassword: z.string().min(8) })
    const { currentPassword, newPassword } = schema.parse(req.body)

    const [hashRow] = await db.select().from(appConfig).where(eq(appConfig.key, 'password_hash'))
    const hash = hashRow?.value as string | null

    if (!hash || hash === 'null') {
      res.status(400).json(fail('App not set up', 'NOT_SETUP'))
      return
    }

    const valid = await verifyPassword(currentPassword, JSON.parse(hash))
    if (!valid) {
      res.status(401).json(fail('Current password is incorrect', 'INVALID_CREDENTIALS'))
      return
    }

    const newHash = await hashPassword(newPassword)
    await db.update(appConfig)
      .set({ value: JSON.stringify(newHash), updatedAt: new Date() })
      .where(eq(appConfig.key, 'password_hash'))

    res.json(ok({ updated: true }))
  } catch (err) { next(err) }
}

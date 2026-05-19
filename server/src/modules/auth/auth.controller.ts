import type { Request, Response, NextFunction } from 'express'
import { setupSchema, loginSchema } from '@submanager/shared'
import { hashPassword, verifyPassword } from '../../lib/password'
import { signToken } from '../../lib/jwt'
import { ok, fail } from '../../lib/response'
import { db } from '../../config/database'
import { appConfig } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { env } from '../../config/env'

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

export async function setup(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { password } = setupSchema.parse(req.body)

    const [existing] = await db.select().from(appConfig).where(eq(appConfig.key, 'setup_complete'))
    if (existing?.value === 'true') {
      res.status(400).json(fail('App is already set up', 'ALREADY_SETUP'))
      return
    }

    const hash = await hashPassword(password)

    await db.insert(appConfig).values([
      { key: 'password_hash', value: JSON.stringify(hash) },
      { key: 'setup_complete', value: 'true' },
    ]).onConflictDoUpdate({
      target: appConfig.key,
      set: { value: JSON.stringify(hash), updatedAt: new Date() },
    })

    await db.insert(appConfig).values({ key: 'setup_complete', value: 'true' })
      .onConflictDoUpdate({ target: appConfig.key, set: { value: 'true', updatedAt: new Date() } })

    const token = signToken({ sub: 'user' })
    res.cookie('token', token, COOKIE_OPTIONS)
    res.json(ok({ message: 'Setup complete' }))
  } catch (err) {
    next(err)
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { password } = loginSchema.parse(req.body)

    const [hashRow] = await db.select().from(appConfig).where(eq(appConfig.key, 'password_hash'))
    const hash = hashRow?.value as string | null

    if (!hash || hash === 'null') {
      res.status(400).json(fail('App not set up yet', 'NOT_SETUP'))
      return
    }

    const valid = await verifyPassword(password, JSON.parse(hash))
    if (!valid) {
      res.status(401).json(fail('Incorrect password', 'INVALID_CREDENTIALS'))
      return
    }

    const token = signToken({ sub: 'user' })
    res.cookie('token', token, COOKIE_OPTIONS)
    res.json(ok({ message: 'Logged in' }))
  } catch (err) {
    next(err)
  }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  res.clearCookie('token')
  res.json(ok({ message: 'Logged out' }))
}

export async function me(_req: Request, res: Response): Promise<void> {
  res.json(ok({ authenticated: true }))
}

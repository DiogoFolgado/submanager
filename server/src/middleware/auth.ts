import type { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../lib/jwt'
import { fail } from '../lib/response'

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  try {
    const token = req.cookies?.token as string | undefined
    if (!token) {
      res.status(401).json(fail('Not authenticated', 'UNAUTHORIZED'))
      return
    }
    verifyToken(token)
    next()
  } catch {
    res.status(401).json(fail('Invalid or expired token', 'UNAUTHORIZED'))
  }
}

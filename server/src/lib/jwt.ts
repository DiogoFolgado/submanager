import jwt from 'jsonwebtoken'
import { env } from '../config/env'

export function signToken(payload: Record<string, unknown>): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] })
}

export function verifyToken(token: string): Record<string, unknown> {
  return jwt.verify(token, env.JWT_SECRET) as Record<string, unknown>
}

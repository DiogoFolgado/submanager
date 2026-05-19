import { Router } from 'express'
import { setup, login, logout, me } from './auth.controller'
import { requireAuth } from '../../middleware/auth'

export const authRouter = Router()

authRouter.post('/setup', setup)
authRouter.post('/login', login)
authRouter.post('/logout', logout)
authRouter.get('/me', requireAuth, me)

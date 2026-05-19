import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import { env } from './config/env'
import { errorHandler } from './middleware/errorHandler'
import { authRouter } from './modules/auth/auth.router'
import { categoriesRouter } from './modules/categories/categories.router'
import { paymentMethodsRouter } from './modules/paymentMethods/paymentMethods.router'
import { subscriptionsRouter } from './modules/subscriptions/subscriptions.router'
import { analyticsRouter } from './modules/analytics/analytics.router'
import { exportRouter } from './modules/export/export.router'
import { settingsRouter } from './modules/settings/settings.router'

const app = express()

app.use(helmet())
app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true,
}))
app.use(express.json())
app.use(cookieParser())

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many requests, please try again later.',
})

app.use('/api/auth', authLimiter, authRouter)
app.use('/api/categories', categoriesRouter)
app.use('/api/payment-methods', paymentMethodsRouter)
app.use('/api/subscriptions', subscriptionsRouter)
app.use('/api/analytics', analyticsRouter)
app.use('/api/export', exportRouter)
app.use('/api/settings', settingsRouter)

app.use(errorHandler)

export { app }

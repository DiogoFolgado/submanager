import { Router } from 'express'
import { summary, byCategory, monthlyTrend, yearOverYear } from './analytics.controller'
import { requireAuth } from '../../middleware/auth'

export const analyticsRouter = Router()

analyticsRouter.use(requireAuth)
analyticsRouter.get('/summary', summary)
analyticsRouter.get('/by-category', byCategory)
analyticsRouter.get('/monthly-trend', monthlyTrend)
analyticsRouter.get('/year-over-year', yearOverYear)

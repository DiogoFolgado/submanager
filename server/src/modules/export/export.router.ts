import { Router } from 'express'
import { exportCsv, exportJson } from './export.controller'
import { requireAuth } from '../../middleware/auth'

export const exportRouter = Router()

exportRouter.use(requireAuth)
exportRouter.get('/csv', exportCsv)
exportRouter.get('/json', exportJson)

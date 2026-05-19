import { Router } from 'express'
import { getSettings, updateSettings, changePassword } from './settings.controller'
import { requireAuth } from '../../middleware/auth'

export const settingsRouter = Router()

settingsRouter.use(requireAuth)
settingsRouter.get('/', getSettings)
settingsRouter.patch('/', updateSettings)
settingsRouter.post('/change-password', changePassword)

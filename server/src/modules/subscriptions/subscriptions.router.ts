import { Router } from 'express'
import {
  getAll, getOne, create, update, remove,
  cancel, reactivate, getPriceHistory,
  getUpcoming, getTrials,
} from './subscriptions.controller'
import { requireAuth } from '../../middleware/auth'

export const subscriptionsRouter = Router()

subscriptionsRouter.use(requireAuth)
subscriptionsRouter.get('/upcoming', getUpcoming)
subscriptionsRouter.get('/trials', getTrials)
subscriptionsRouter.get('/', getAll)
subscriptionsRouter.post('/', create)
subscriptionsRouter.get('/:id', getOne)
subscriptionsRouter.patch('/:id', update)
subscriptionsRouter.delete('/:id', remove)
subscriptionsRouter.post('/:id/cancel', cancel)
subscriptionsRouter.post('/:id/reactivate', reactivate)
subscriptionsRouter.get('/:id/price-history', getPriceHistory)

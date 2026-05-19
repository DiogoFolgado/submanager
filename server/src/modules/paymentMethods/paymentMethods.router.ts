import { Router } from 'express'
import { getAll, create, update, remove } from './paymentMethods.controller'
import { requireAuth } from '../../middleware/auth'

export const paymentMethodsRouter = Router()

paymentMethodsRouter.use(requireAuth)
paymentMethodsRouter.get('/', getAll)
paymentMethodsRouter.post('/', create)
paymentMethodsRouter.patch('/:id', update)
paymentMethodsRouter.delete('/:id', remove)

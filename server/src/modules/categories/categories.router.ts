import { Router } from 'express'
import { getAll, create, update, remove } from './categories.controller'
import { requireAuth } from '../../middleware/auth'

export const categoriesRouter = Router()

categoriesRouter.use(requireAuth)
categoriesRouter.get('/', getAll)
categoriesRouter.post('/', create)
categoriesRouter.patch('/:id', update)
categoriesRouter.delete('/:id', remove)

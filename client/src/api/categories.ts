import { api } from './client'
import type { Category } from '../types'
import type { CreateCategoryInput, UpdateCategoryInput } from '@submanager/shared'

export const categoriesApi = {
  getAll: () => api.get<Category[]>('/categories'),
  create: (data: CreateCategoryInput) => api.post<Category>('/categories', data),
  update: (id: string, data: UpdateCategoryInput) => api.patch<Category>(`/categories/${id}`, data),
  remove: (id: string) => api.delete<{ deleted: boolean }>(`/categories/${id}`),
}

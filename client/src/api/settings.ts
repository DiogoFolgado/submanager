import { api } from './client'
import type { AppSettings } from '../types'

export const settingsApi = {
  get: () => api.get<Record<string, unknown>>('/settings'),
  update: (data: Partial<AppSettings>) => api.patch<{ updated: boolean }>('/settings', data),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post<{ updated: boolean }>('/settings/change-password', { currentPassword, newPassword }),
}

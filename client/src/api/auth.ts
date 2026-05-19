import { api } from './client'

export const authApi = {
  setup: (password: string) => api.post<{ message: string }>('/auth/setup', { password }),
  login: (password: string) => api.post<{ message: string }>('/auth/login', { password }),
  logout: () => api.post<{ message: string }>('/auth/logout'),
  me: () => api.get<{ authenticated: boolean }>('/auth/me'),
}

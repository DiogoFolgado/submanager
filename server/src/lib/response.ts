import type { ApiResponse, PaginatedMeta } from '@submanager/shared'

export function ok<T>(data: T, meta?: Record<string, unknown>): ApiResponse<T> {
  return { data, error: null, meta: meta ?? null }
}

export function okPaginated<T>(data: T, paginatedMeta: PaginatedMeta): ApiResponse<T> {
  return { data, error: null, meta: paginatedMeta as unknown as Record<string, unknown> }
}

export function fail(message: string, code = 'UNKNOWN'): ApiResponse<null> {
  return { data: null, error: { message, code }, meta: null }
}

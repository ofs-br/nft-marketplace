import axios, { type AxiosError } from 'axios'
import { env } from '@/shared/config/env'

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'TRANSIENT_ERROR'
  | 'RATE_LIMITED'
  | 'UNKNOWN'

export interface ApiError {
  status: number
  code: ApiErrorCode
  message: string
  details?: Array<{ field?: string; code?: string; message: string }>
  isTransient: boolean
  isAuthExpired: boolean
}

export interface ApiErrorResponse {
  error: {
    code: ApiErrorCode
    message: string
    details?: Array<{ field?: string; code?: string; message: string }>
  }
}

export const http = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
})

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status ?? 0
    const payload = error.response?.data?.error
    const code = payload?.code ?? (status === 401 ? 'UNAUTHORIZED' : status >= 500 || status === 0 ? 'TRANSIENT_ERROR' : 'UNKNOWN')

    const normalized: ApiError = {
      status,
      code,
      message: payload?.message ?? error.message ?? 'Unexpected error',
      details: payload?.details,
      isTransient: status >= 500 || status === 0,
      isAuthExpired: status === 401,
    }

    return Promise.reject(normalized)
  },
)

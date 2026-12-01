import axios, { type AxiosError, type AxiosRequestConfig } from 'axios'
import { env } from '@/shared/config/env'
import { apiErrorResponseSchema, type ApiError } from '@/shared/contracts/common'
import { getAuthToken, getOrCreateGuestId } from '@/shared/lib/storage'

export interface RequestOptions extends AxiosRequestConfig {
  idempotencyKey?: string
}

export class ContractParseError extends Error {
  constructor(message = 'Invalid API response contract') {
    super(message)
    this.name = 'ContractParseError'
  }
}

export const http = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
})

http.interceptors.request.use((config) => {
  const options = config as RequestOptions
  config.headers = config.headers ?? {}
  const token = getAuthToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  config.headers['X-Guest-Id'] = getOrCreateGuestId()
  if (options.idempotencyKey) {
    config.headers['Idempotency-Key'] = options.idempotencyKey
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<unknown>) => {
    const status = error.response?.status ?? 0
    const parsed = apiErrorResponseSchema.safeParse(error.response?.data)
    const payload = parsed.success ? parsed.data.error : undefined
    const code =
      payload?.code ?? (status === 401 ? 'UNAUTHORIZED' : status >= 500 || status === 0 ? 'TRANSIENT_ERROR' : 'UNKNOWN')

    const normalized: ApiError = {
      status,
      code,
      message: payload?.message ?? error.message ?? 'Unexpected error',
      details: payload?.details,
      isTransient: status >= 500 || status === 0 || code === 'TRANSIENT_ERROR',
      isAuthExpired: status === 401 || code === 'UNAUTHORIZED',
    }

    return Promise.reject(normalized)
  },
)

export function parseResponse<T>(schema: { parse: (data: unknown) => T }, data: unknown): T {
  try {
    return schema.parse(data)
  } catch {
    throw new ContractParseError()
  }
}

import axios, { AxiosHeaders, type AxiosError, type AxiosRequestConfig } from 'axios'
import { env } from '@/shared/config/env'
import { apiErrorResponseSchema, type ApiError } from '@/shared/contracts/common'
import { clearAuthToken, getAuthToken, getOrCreateGuestId } from '@/shared/lib/storage'

export interface RequestOptions extends AxiosRequestConfig {
  idempotencyKey?: string
}

export class ContractParseError extends Error {
  constructor(message = 'Invalid API response contract') {
    super(message)
    this.name = 'ContractParseError'
  }
}

type AuthExpiredListener = (error: ApiError) => void
const authExpiredListeners = new Set<AuthExpiredListener>()

export function onAuthExpired(listener: AuthExpiredListener) {
  authExpiredListeners.add(listener)
  return () => {
    authExpiredListeners.delete(listener)
  }
}

function notifyAuthExpired(error: ApiError) {
  for (const listener of authExpiredListeners) listener(error)
}

export const http = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
})

http.interceptors.request.use((config) => {
  const options = config as RequestOptions
  const headers = AxiosHeaders.from(config.headers)

  const token = getAuthToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  else headers.delete('Authorization')

  headers.set('X-Guest-Id', getOrCreateGuestId())

  if (options.idempotencyKey) {
    headers.set('Idempotency-Key', options.idempotencyKey)
  }
  config.headers = headers
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<unknown>) => {
    const status = error.response?.status ?? 0
    const parsed = apiErrorResponseSchema.safeParse(error.response?.data)
    const payload = parsed.success ? parsed.data.error : undefined
    const isTimeout = error.code === 'ECONNABORTED'
    const code =
      payload?.code ??
      (status === 401
        ? 'UNAUTHORIZED'
        : status >= 500 || status === 0
          ? 'TRANSIENT_ERROR'
          : 'UNKNOWN')

    const normalized: ApiError = {
      status,
      code,
      message: payload?.message ?? (isTimeout ? 'Tempo limite excedido' : error.message) ?? 'Erro inesperado',
      details: payload?.details,
      isTransient: status >= 500 || status === 0 || code === 'TRANSIENT_ERROR' || isTimeout,
      isAuthExpired: status === 401 || code === 'UNAUTHORIZED',
    }

    if (normalized.isAuthExpired) {
      const requestUrl = String(error.config?.url ?? '')
      const hadToken = Boolean(getAuthToken())
      const isAuthAttempt = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/signup')
      clearAuthToken()
      if (hadToken && !isAuthAttempt) notifyAuthExpired(normalized)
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

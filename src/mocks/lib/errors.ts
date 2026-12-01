import type { ApiErrorCode, ApiErrorDetail } from '@/shared/contracts/common'

export class MockApiError extends Error {
  readonly status: number
  readonly code: ApiErrorCode
  readonly details?: ApiErrorDetail[]

  constructor(status: number, code: ApiErrorCode, message: string, details?: ApiErrorDetail[]) {
    super(message)
    this.name = 'MockApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export const unauthorized = (message = 'Authentication required') => new MockApiError(401, 'UNAUTHORIZED', message)

export const forbidden = (message = 'You do not have access to this resource') => new MockApiError(403, 'FORBIDDEN', message)

export const notFound = (message = 'Resource not found') => new MockApiError(404, 'NOT_FOUND', message)

export const conflict = (message: string, details?: ApiErrorDetail[]) => new MockApiError(409, 'CONFLICT', message, details)

export const validationError = (message: string, details?: ApiErrorDetail[]) =>
  new MockApiError(400, 'VALIDATION_ERROR', message, details)

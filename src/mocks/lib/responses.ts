import { HttpResponse } from 'msw'
import type { ApiErrorCode, ApiErrorDetail } from '@/shared/contracts/common'
import { MockApiError } from './errors'

export function jsonError(status: number, code: ApiErrorCode, message: string, details?: ApiErrorDetail[]) {
  return HttpResponse.json({ error: { code, message, ...(details ? { details } : {}) } }, { status })
}

export async function handleApi(resolver: () => Promise<Response> | Response): Promise<Response> {
  try {
    return await resolver()
  } catch (error) {
    if (error instanceof MockApiError) {
      return jsonError(error.status, error.code, error.message, error.details)
    }
    return jsonError(500, 'TRANSIENT_ERROR', 'Unexpected mock server error')
  }
}

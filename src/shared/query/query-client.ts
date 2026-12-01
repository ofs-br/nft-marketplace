import { QueryClient } from '@tanstack/react-query'
import type { ApiError } from '@/shared/contracts/common'

function isNonRetryableStatus(status?: number) {
  return status !== undefined && [400, 401, 403, 404, 409].includes(status)
}

export function shouldRetryQuery(failureCount: number, error: unknown) {
  const apiError = error as Partial<ApiError>
  if (isNonRetryableStatus(apiError.status)) return false
  if (apiError.isTransient === false && apiError.status !== undefined) return false
  return failureCount < 2
}

export function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: true,
        retry: shouldRetryQuery,
      },
      mutations: {
        retry: 0,
      },
    },
  })
}

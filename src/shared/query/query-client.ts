import { QueryClient } from '@tanstack/react-query'
import type { ApiError } from '@/shared/api/http'

export function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: true,
        retry: (failureCount, error) => {
          const apiError = error as Partial<ApiError>
          if (apiError.status && [400, 401, 403, 404, 409].includes(apiError.status)) return false
          return failureCount < 2
        },
      },
      mutations: {
        retry: 0,
      },
    },
  })
}

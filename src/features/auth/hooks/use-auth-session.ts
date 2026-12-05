import { useQuery } from '@tanstack/react-query'
import { getSession } from '@/shared/api/auth-client'
import type { ApiError } from '@/shared/contracts/common'
import type { SessionResponse } from '@/shared/contracts/auth'
import { clearAuthToken, getAuthToken } from '@/shared/lib/storage'
import { queryKeys } from '@/shared/query/keys'

export function useAuthSession() {
  const query = useQuery<SessionResponse | null>({
    queryKey: queryKeys.auth.session(),
    queryFn: async ({ signal }) => {
      if (!getAuthToken()) return null

      try {
        return await getSession(signal)
      } catch (error) {
        if ((error as Partial<ApiError>).isAuthExpired) {
          clearAuthToken()
          return null
        }
        throw error
      }
    },
    retry: false,
  })

  return {
    session: query.data ?? null,
    user: query.data?.user ?? null,
    isAuthenticated: Boolean(query.data),
    isLoading: query.isLoading,
    isError: query.isError,
  }
}

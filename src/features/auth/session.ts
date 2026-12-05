import type { QueryClient } from '@tanstack/react-query'
import { getSession } from '@/shared/api/auth-client'
import type { SessionResponse } from '@/shared/contracts/auth'
import type { ApiError } from '@/shared/contracts/common'
import { queryKeys } from '@/shared/query/keys'
import { clearPrivateQueriesOnLogout } from '@/shared/query/invalidation'
import { clearAuthToken } from '@/shared/lib/storage'

export async function ensureSession(queryClient: QueryClient): Promise<SessionResponse | null> {
  try {
    return await queryClient.fetchQuery({
      queryKey: queryKeys.auth.session(),
      queryFn: ({ signal }) => getSession(signal),
      staleTime: 30_000,
    })
  } catch (error) {
    if ((error as Partial<ApiError>).isAuthExpired) {
      clearAuthToken()
      await clearPrivateQueriesOnLogout(queryClient).catch(() => undefined)
    }
    return null
  }
}

export async function requireAuth(queryClient: QueryClient) {
  const session = await ensureSession(queryClient)
  return session
}

export async function cleanupAfterLogout(queryClient: QueryClient) {
  clearAuthToken()
  await clearPrivateQueriesOnLogout(queryClient)
}

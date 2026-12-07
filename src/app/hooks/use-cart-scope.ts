import { useMemo } from 'react'
import { getOrCreateGuestId } from '@/shared/lib/storage'
import { useAuthSession } from '@/features/auth/hooks/use-auth-session'

export type ActiveCartScope = { userId: string } | { guestId: string }

/**
 * Resolves the cart scope the API uses for the current visitor. Authenticated
 * requests use the user id; everyone else keeps a stable guest id, so a guest
 * cart survives refreshes and never leaks into another account's cache entry.
 */
export function useCartScope() {
  const { user, isAuthenticated, isLoading } = useAuthSession()
  const scope = useMemo<ActiveCartScope>(
    () => (isAuthenticated && user ? { userId: user.id } : { guestId: getOrCreateGuestId() }),
    [isAuthenticated, user],
  )

  return { scope, isLoading }
}

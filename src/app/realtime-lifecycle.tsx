import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthSession } from '@/features/auth/hooks/use-auth-session'
import { getOrCreateGuestId } from '@/shared/lib/storage'
import {
  getActiveCartQuoteContext,
  getPendingOrderId,
  getVisibleNftIds,
} from '@/shared/realtime/active-resources'
import {
  applyRealtimeEvent,
  createRealtimeState,
  reconcileActiveResourcesOnReconnect,
} from '@/shared/realtime/reconciliation'
import { connectSocket, disconnectSocket, syncSocketAuth } from '@/shared/realtime/socket'

export function RealtimeLifecycle() {
  const { session } = useAuthSession()
  const queryClient = useQueryClient()
  const stateRef = useRef(createRealtimeState())
  const userId = session?.user.id
  const userIdRef = useRef(userId)

  useEffect(() => {
    userIdRef.current = userId
  }, [userId])

  useEffect(() => {
    // Switching user/account resets dedupe/version guards so a new session does
    // not ignore legitimate events because of a previous user's state.
    stateRef.current = createRealtimeState()
    syncSocketAuth()
  }, [session?.expiresAt, userId])

  useEffect(() => {
    const socket = connectSocket()

    const scope = () =>
      userIdRef.current ? { userId: userIdRef.current } : { guestId: getOrCreateGuestId() }

    const reconcile = () => {
      const currentScope = scope()
      void reconcileActiveResourcesOnReconnect(queryClient, {
        nftIds: getVisibleNftIds(queryClient),
        ...currentScope,
        ...getActiveCartQuoteContext(queryClient, currentScope),
        pendingOrderId: getPendingOrderId(userIdRef.current),
      })
    }

    const onNftUpdated = (payload: unknown) => {
      void applyRealtimeEvent(queryClient, payload, stateRef.current, userIdRef.current)
    }
    const onOrderUpdated = (payload: unknown) => {
      void applyRealtimeEvent(queryClient, payload, stateRef.current, userIdRef.current)
    }

    socket.on('nft.updated', onNftUpdated)
    socket.on('order.updated', onOrderUpdated)
    socket.on('connect', reconcile)

    // connectSocket() may already be connected (or connect before listener in
    // edge cases), so reconcile once for the active session.
    if (socket.connected) reconcile()

    return () => {
      socket.off('nft.updated', onNftUpdated)
      socket.off('order.updated', onOrderUpdated)
      socket.off('connect', reconcile)
      // In dev StrictMode this may run once; disconnect fully to avoid leaked listeners.
      disconnectSocket()
    }
  }, [queryClient])

  return null
}

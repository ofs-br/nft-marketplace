import type { QueryClient } from '@tanstack/react-query'
import { realtimeEventSchema, type OrderStatus, type RealtimeEvent } from '@/shared/contracts/events'
import { queryKeys } from '@/shared/query/keys'
import { invalidateAfterNftUpdated, invalidateAfterOrderUpdated } from '@/shared/query/invalidation'

const TERMINAL_ORDER_STATUSES: OrderStatus[] = ['confirmed', 'refused']

export interface RealtimeState {
  seenEventIds: Set<string>
  lastVersionByResource: Map<string, number>
}

export function createRealtimeState(): RealtimeState {
  return { seenEventIds: new Set(), lastVersionByResource: new Map() }
}

function resourceKey(event: RealtimeEvent) {
  return event.type === 'nft.updated' ? `nft:${event.resource.nftId}` : `order:${event.resource.orderId}`
}

export function shouldApplyEvent(event: RealtimeEvent, state: RealtimeState, currentUserId?: string) {
  if (state.seenEventIds.has(event.id)) return false
  if (event.type === 'order.updated' && currentUserId && event.resource.userId !== currentUserId) return false
  const key = resourceKey(event)
  const lastVersion = state.lastVersionByResource.get(key)
  if (lastVersion !== undefined && event.version <= lastVersion) return false
  return true
}

export function markEventApplied(event: RealtimeEvent, state: RealtimeState) {
  state.seenEventIds.add(event.id)
  state.lastVersionByResource.set(resourceKey(event), event.version)
}

export async function applyRealtimeEvent(queryClient: QueryClient, rawEvent: unknown, state: RealtimeState, currentUserId?: string) {
  const parsed = realtimeEventSchema.safeParse(rawEvent)
  if (!parsed.success) return
  const event = parsed.data
  if (!shouldApplyEvent(event, state, currentUserId)) return

  if (event.type === 'order.updated') {
    const existing = queryClient.getQueryData<{ status: OrderStatus }>(queryKeys.orders.detail(event.resource.userId, event.resource.orderId))
    if (existing && TERMINAL_ORDER_STATUSES.includes(existing.status) && event.payload.status === 'pending') {
      markEventApplied(event, state)
      return
    }
    await invalidateAfterOrderUpdated(queryClient, event)
  } else {
    await invalidateAfterNftUpdated(queryClient, event)
  }

  markEventApplied(event, state)
}

export async function reconcileActiveResourcesOnReconnect(
  queryClient: QueryClient,
  params: { nftIds?: string[]; userId?: string; guestId?: string; cartId?: string; coupon?: string | null; pendingOrderId?: string },
) {
  const tasks: Promise<unknown>[] = []
  for (const nftId of params.nftIds ?? []) {
    tasks.push(queryClient.invalidateQueries({ queryKey: queryKeys.nfts.detail(nftId) }))
  }
  tasks.push(queryClient.invalidateQueries({ queryKey: queryKeys.nfts.lists() }))

  if (params.userId || params.guestId) {
    tasks.push(queryClient.invalidateQueries({ queryKey: queryKeys.cart.current({ userId: params.userId, guestId: params.guestId }) }))
  }

  if (params.cartId) {
    tasks.push(queryClient.invalidateQueries({ queryKey: queryKeys.quote.current(params.cartId, params.coupon) }))
  } else if (params.userId || params.guestId) {
    // Cart scope is known but cart id/coupon may not be loaded yet; invalidate
    // all quote queries so the active quote refetches after reconnect.
    tasks.push(queryClient.invalidateQueries({ queryKey: queryKeys.quote.all() }))
  }

  if (params.userId && params.pendingOrderId) {
    tasks.push(queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(params.userId, params.pendingOrderId) }))
  }

  await Promise.all(tasks)
}

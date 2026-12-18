import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import { queryKeys } from '@/shared/query/keys'
import {
  applyRealtimeEvent,
  createRealtimeState,
  markEventApplied,
  reconcileActiveResourcesOnReconnect,
  shouldApplyEvent,
} from '@/shared/realtime/reconciliation'

function makeQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } })
}

const nftEvent = {
  id: 'evt_nft_1',
  type: 'nft.updated' as const,
  version: 1,
  occurredAt: '2026-03-13T10:00:00.000Z',
  resource: { kind: 'nft' as const, nftId: 'nft_01' },
  payload: { priceEth: '1.25' },
}

const orderEvent = {
  id: 'evt_order_1',
  type: 'order.updated' as const,
  version: 1,
  occurredAt: '2026-03-13T10:00:00.000Z',
  resource: { kind: 'order' as const, orderId: 'ord_1', userId: 'usr_ava' },
  payload: { status: 'confirmed' as const, txRef: 'tx_1' },
}

describe('realtime reconciliation guards', () => {
  it('ignores duplicate event ids', () => {
    const state = createRealtimeState()
    expect(shouldApplyEvent(nftEvent, state)).toBe(true)
    markEventApplied(nftEvent, state)
    expect(shouldApplyEvent({ ...nftEvent, version: 2 }, state)).toBe(false)
  })

  it('ignores an older version for the same resource', () => {
    const state = createRealtimeState()
    markEventApplied({ ...nftEvent, version: 2 }, state)
    expect(shouldApplyEvent({ ...nftEvent, id: 'evt_nft_2', version: 1 }, state)).toBe(false)
  })

  it('accepts a newer version for the same resource', () => {
    const state = createRealtimeState()
    markEventApplied({ ...nftEvent, version: 2 }, state)
    expect(shouldApplyEvent({ ...nftEvent, id: 'evt_nft_3', version: 3 }, state)).toBe(true)
  })

  it('ignores order.updated events for another user', () => {
    const state = createRealtimeState()
    expect(shouldApplyEvent(orderEvent, state, 'usr_leo')).toBe(false)
    expect(shouldApplyEvent(orderEvent, state, 'usr_ava')).toBe(true)
  })

  it('does not regress a terminal order back to pending', async () => {
    const queryClient = makeQueryClient()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue()
    const state = createRealtimeState()

    queryClient.setQueryData(queryKeys.orders.detail('usr_ava', 'ord_1'), { status: 'confirmed' })

    await applyRealtimeEvent(
      queryClient,
      { ...orderEvent, id: 'evt_order_pending', version: 2, payload: { status: 'pending' } },
      state,
      'usr_ava',
    )

    expect(invalidate).not.toHaveBeenCalled()
    // stale pending event must not be replayed later after the real terminal event
    expect(shouldApplyEvent(orderEvent, state, 'usr_ava')).toBe(false)
  })

  it('applies order.updated for the current user and invalidates caches', async () => {
    const queryClient = makeQueryClient()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue()
    const state = createRealtimeState()

    await applyRealtimeEvent(queryClient, orderEvent, state, 'usr_ava')

    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.orders.detail('usr_ava', 'ord_1') })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.cart.all() })
  })

  it('invalidates nft, cart and quote caches for nft.updated', async () => {
    const queryClient = makeQueryClient()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue()
    const state = createRealtimeState()

    await applyRealtimeEvent(queryClient, nftEvent, state)

    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.nfts.detail('nft_01') })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.nfts.lists() })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.cart.all() })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.quote.all() })
  })

  it('ignores invalid payloads', async () => {
    const queryClient = makeQueryClient()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue()
    const state = createRealtimeState()

    await applyRealtimeEvent(queryClient, { type: 'nft.updated' }, state)

    expect(invalidate).not.toHaveBeenCalled()
  })
})

describe('reconcileActiveResourcesOnReconnect', () => {
  it('invalidates visible nfts, cart scope, quote and pending order', async () => {
    const queryClient = makeQueryClient()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue()

    await reconcileActiveResourcesOnReconnect(queryClient, {
      nftIds: ['nft_01', 'nft_02'],
      userId: 'usr_ava',
      cartId: 'cart_1',
      coupon: 'KURIO10',
      pendingOrderId: 'ord_9',
    })

    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.nfts.detail('nft_01') })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.nfts.detail('nft_02') })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.nfts.lists() })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.cart.current({ userId: 'usr_ava' }) })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.quote.current('cart_1', 'KURIO10') })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.orders.detail('usr_ava', 'ord_9') })
  })

  it('falls back to quote invalidation when cart scope exists but cart id is unknown', async () => {
    const queryClient = makeQueryClient()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue()

    await reconcileActiveResourcesOnReconnect(queryClient, {
      guestId: 'guest_1',
    })

    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.cart.current({ guestId: 'guest_1' }) })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.quote.all() })
  })
})

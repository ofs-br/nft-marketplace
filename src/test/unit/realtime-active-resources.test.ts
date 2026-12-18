import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { queryKeys } from '@/shared/query/keys'
import {
  getActiveCartQuoteContext,
  getPendingOrderId,
  getVisibleNftIds,
} from '@/shared/realtime/active-resources'

vi.mock('@/features/checkout/lib/checkout-storage', () => ({
  readCheckoutOrderId: vi.fn(),
}))

import { readCheckoutOrderId } from '@/features/checkout/lib/checkout-storage'

function makeQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } })
}

describe('realtime active resources', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('collects visible nft detail ids from the query cache', () => {
    const queryClient = makeQueryClient()
    queryClient.setQueryData(queryKeys.nfts.detail('nft_01'), { id: 'nft_01' })
    queryClient.setQueryData(queryKeys.nfts.detail('nft_02'), { id: 'nft_02' })
    // Unrelated query must not leak.
    queryClient.setQueryData(queryKeys.cart.current({ guestId: 'guest_1' }), { id: 'cart_1' })

    expect(getVisibleNftIds(queryClient).sort()).toEqual(['nft_01', 'nft_02'])
  })

  it('returns cart id and coupon for the active scope', () => {
    const queryClient = makeQueryClient()
    queryClient.setQueryData(queryKeys.cart.current({ userId: 'usr_ava' }), {
      id: 'cart_77',
      couponCode: 'KURIO10',
    })

    expect(getActiveCartQuoteContext(queryClient, { userId: 'usr_ava' })).toEqual({
      cartId: 'cart_77',
      coupon: 'KURIO10',
    })
  })

  it('returns undefined cart context when cart is missing', () => {
    const queryClient = makeQueryClient()
    expect(getActiveCartQuoteContext(queryClient, { guestId: 'guest_1' })).toEqual({
      cartId: undefined,
      coupon: undefined,
    })
  })

  it('reads pending order id only for authenticated users', () => {
    vi.mocked(readCheckoutOrderId).mockReturnValue('ord_99')

    expect(getPendingOrderId(undefined)).toBeUndefined()
    expect(getPendingOrderId('usr_ava')).toBe('ord_99')
    expect(readCheckoutOrderId).toHaveBeenCalledTimes(1)
    expect(readCheckoutOrderId).toHaveBeenCalledWith('usr_ava')
  })
})

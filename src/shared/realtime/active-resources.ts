import type { QueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/shared/query/keys'
import { readCheckoutOrderId } from '@/features/checkout/lib/checkout-storage'

type CartCache = { id?: unknown; couponCode?: unknown }

export interface RealtimeScope {
  userId?: string
  guestId?: string
}

function normalizeNftIds(values: unknown[]): string[] {
  const ids = new Set<string>()
  for (const value of values) {
    if (typeof value === 'string' && value) ids.add(value)
  }
  return [...ids]
}

export function getVisibleNftIds(queryClient: QueryClient): string[] {
  const queries = queryClient.getQueryCache().findAll({ queryKey: queryKeys.nfts.details() })
  return normalizeNftIds(
    queries
      .filter((query) => query.getObserversCount() > 0 || query.state.status === 'success')
      .map((query) => query.queryKey[2]),
  )
}

export function getActiveCartQuoteContext(queryClient: QueryClient, scope: RealtimeScope) {
  const cart = queryClient.getQueryData<CartCache>(queryKeys.cart.current(scope))
  const cartId = typeof cart?.id === 'string' ? cart.id : undefined
  const coupon = typeof cart?.couponCode === 'string' ? cart.couponCode : cart?.couponCode == null ? undefined : null
  return { cartId, coupon }
}

export function getPendingOrderId(userId?: string) {
  if (!userId) return undefined
  return readCheckoutOrderId(userId)
}

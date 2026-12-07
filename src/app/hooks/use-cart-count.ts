import { useQuery } from '@tanstack/react-query'
import { getCart } from '@/shared/api/cart-client'
import { queryKeys } from '@/shared/query/keys'
import { useCartScope } from './use-cart-scope'

function countItems(cart: { items: Array<{ quantity: number }> }) {
  return cart.items.reduce((total, item) => total + item.quantity, 0)
}

/**
 * Live cart badge count for the current scope (authenticated user or guest).
 * The scope is part of the query key, so logging in/out swaps the cache entry
 * instead of reusing another user's count, and cart mutations invalidate it
 * through `queryKeys.cart.current(scope)`.
 */
export function useCartCount() {
  const { scope, isLoading } = useCartScope()

  const query = useQuery({
    queryKey: queryKeys.cart.current(scope),
    queryFn: ({ signal }) => getCart(signal),
    enabled: !isLoading,
    select: countItems,
  })

  return query.data ?? 0
}

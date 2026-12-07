import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addCartItem } from '@/shared/api/cart-client'
import type { AddCartItemRequest } from '@/shared/contracts/cart'
import { invalidateAfterCartMutation } from '@/shared/query/invalidation'
import { useCartScope } from './use-cart-scope'

/**
 * Adds an edition to the current cart. The mutation response is the source of
 * truth for the badge/quote, so callers invalidate the scoped cart cache
 * instead of patching quantities locally.
 */
export function useAddToCart() {
  const queryClient = useQueryClient()
  const { scope } = useCartScope()

  return useMutation({
    mutationFn: (input: AddCartItemRequest) => addCartItem(input),
    onSuccess: async (cart) => {
      await invalidateAfterCartMutation(queryClient, scope, cart.id)
    },
  })
}

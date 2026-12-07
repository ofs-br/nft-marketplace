import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateCartItem } from '@/shared/api/cart-client'
import { invalidateAfterCartMutation } from '@/shared/query/invalidation'
import { useCartScope } from './use-cart-scope'

export function useUpdateCartItem() {
  const queryClient = useQueryClient()
  const { scope } = useCartScope()
  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      updateCartItem(itemId, { quantity }),
    onSuccess: async (cart) => {
      await invalidateAfterCartMutation(queryClient, scope, cart.id)
    },
  })
}

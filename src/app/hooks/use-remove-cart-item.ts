import { useMutation, useQueryClient } from '@tanstack/react-query'
import { removeCartItem } from '@/shared/api/cart-client'
import { invalidateAfterCartMutation } from '@/shared/query/invalidation'
import { useCartScope } from './use-cart-scope'

export function useRemoveCartItem() {
  const queryClient = useQueryClient()
  const { scope } = useCartScope()
  return useMutation({
    mutationFn: ({ itemId }: { itemId: string }) => removeCartItem(itemId),
    onSuccess: async (cart) => {
      await invalidateAfterCartMutation(queryClient, scope, cart.id)
    },
  })
}

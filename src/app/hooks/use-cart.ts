import { useQuery } from '@tanstack/react-query'
import { getCart } from '@/shared/api/cart-client'
import { queryKeys } from '@/shared/query/keys'
import { useCartScope } from './use-cart-scope'

export function useCart() {
  const { scope, isLoading } = useCartScope()
  const query = useQuery({
    queryKey: queryKeys.cart.current(scope),
    queryFn: ({ signal }) => getCart(signal),
    enabled: !isLoading,
  })
  return { ...query, scope, isScopeLoading: isLoading }
}

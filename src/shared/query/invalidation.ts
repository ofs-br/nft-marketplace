import type { QueryClient } from '@tanstack/react-query'
import type { NftUpdatedEvent, OrderUpdatedEvent } from '@/shared/contracts/events'
import { queryKeys } from './keys'

export async function invalidateAfterCartMutation(queryClient: QueryClient, scope: { userId?: string; guestId?: string }, cartId?: string) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.cart.current(scope) }),
    cartId ? queryClient.invalidateQueries({ queryKey: queryKeys.quote.current(cartId) }) : queryClient.invalidateQueries({ queryKey: queryKeys.quote.all() }),
  ])
}

export async function invalidateAfterFavoriteMutation(queryClient: QueryClient, userId: string, nftId?: string) {
  const tasks = [queryClient.invalidateQueries({ queryKey: queryKeys.favorites.list(userId) })]
  if (nftId) tasks.push(queryClient.invalidateQueries({ queryKey: queryKeys.nfts.detail(nftId) }))
  tasks.push(queryClient.invalidateQueries({ queryKey: queryKeys.nfts.lists() }))
  await Promise.all(tasks)
}

export async function invalidateAfterNftUpdated(queryClient: QueryClient, event: NftUpdatedEvent) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.nfts.detail(event.resource.nftId) }),
    queryClient.invalidateQueries({ queryKey: queryKeys.nfts.lists() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.cart.all() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.quote.all() }),
  ])
}

export async function invalidateAfterOrderUpdated(queryClient: QueryClient, event: OrderUpdatedEvent) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(event.resource.userId, event.resource.orderId) }),
    queryClient.invalidateQueries({ queryKey: queryKeys.cart.all() }),
  ])
}

export async function clearPrivateQueriesOnLogout(queryClient: QueryClient) {
  await queryClient.cancelQueries()
  queryClient.removeQueries({ queryKey: queryKeys.auth.all() })
  queryClient.removeQueries({ queryKey: queryKeys.favorites.all() })
  queryClient.removeQueries({ queryKey: queryKeys.cart.all() })
  queryClient.removeQueries({ queryKey: queryKeys.quote.all() })
  queryClient.removeQueries({ queryKey: queryKeys.orders.all() })
  queryClient.removeQueries({ queryKey: queryKeys.profile.all() })
  queryClient.removeQueries({ queryKey: queryKeys.wallets.all() })
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { getSession } from '@/shared/api/auth-client'
import { addFavorite, listFavorites, removeFavorite } from '@/shared/api/favorites-client'
import type { NftSummary } from '@/shared/contracts/catalog'
import { queryKeys } from '@/shared/query/keys'
import { invalidateAfterFavoriteMutation } from '@/shared/query/invalidation'

export function useFavorites(returnTo: string) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const session = useQuery({ queryKey: queryKeys.auth.session(), queryFn: ({ signal }) => getSession(signal), retry: false })
  const userId = session.data?.user.id
  const favorites = useQuery({
    queryKey: userId ? queryKeys.favorites.list(userId) : ['favorites', 'guest'],
    queryFn: ({ signal }) => listFavorites(signal),
    enabled: Boolean(userId),
  })
  const mutation = useMutation({
    mutationFn: ({ nft, isFavorite }: { nft: NftSummary; isFavorite: boolean }) => isFavorite ? removeFavorite(nft.id) : addFavorite(nft.id),
    onMutate: async ({ nft, isFavorite }) => {
      if (!userId) return undefined
      const key = queryKeys.favorites.list(userId)
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<{ items: NftSummary[] }>(key)
      queryClient.setQueryData<{ items: NftSummary[] }>(key, (current) => ({ items: isFavorite ? (current?.items ?? []).filter((item) => item.id !== nft.id) : [...(current?.items ?? []), nft] }))
      return { key, previous }
    },
    onError: (_error, _variables, context) => {
      if (context) queryClient.setQueryData(context.key, context.previous)
    },
    onSettled: async (_data, _error, variables) => {
      if (userId) await invalidateAfterFavoriteMutation(queryClient, userId, variables.nft.id)
    },
  })

  const isFavorite = (nftId: string) => favorites.data?.items.some((item) => item.id === nftId) ?? false
  const toggleFavorite = (nft: NftSummary) => {
    if (!userId) {
      void navigate({ to: '/login', search: { redirect: returnTo } })
      return
    }
    const currentFavorite = isFavorite(nft.id)
    mutation.mutate({ nft, isFavorite: currentFavorite })
  }

  return { isFavorite, toggleFavorite, isPending: mutation.isPending }
}

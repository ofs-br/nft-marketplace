import { useQuery } from '@tanstack/react-query'
import { listNfts } from '@/shared/api/catalog-client'
import type { NftDetail } from '@/shared/contracts/catalog'
import { queryKeys } from '@/shared/query/keys'

const RELATED_LIMIT = 5

/**
 * Related NFTs come from the catalog API filtered by the current collection,
 * so the carousel reflects real listings instead of hard-coded cards. The
 * current NFT is removed after the response because the catalog contract has
 * no "exclude" parameter.
 */
export function useRelatedNfts(nft: NftDetail) {
  const search = { page: 1, pageSize: 12, collections: [nft.collection] }
  const query = useQuery({
    queryKey: queryKeys.nfts.list(search),
    queryFn: ({ signal }) => listNfts(search, signal),
  })

  return {
    items: (query.data?.items ?? [])
      .filter((item) => item.id !== nft.id)
      .slice(0, RELATED_LIMIT),
    isPending: query.isPending,
    isError: query.isError,
  }
}

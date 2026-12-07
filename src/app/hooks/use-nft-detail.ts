import { useQuery } from '@tanstack/react-query'
import { getNftDetail } from '@/shared/api/catalog-client'
import { queryKeys } from '@/shared/query/keys'

/**
 * Detail query keyed by NFT id. The global query client already skips retries
 * for 404/validation responses, so an unknown deep link reaches the not-found
 * state immediately while transient failures still get retries.
 */
export function useNftDetail(nftId: string) {
  return useQuery({
    queryKey: queryKeys.nfts.detail(nftId),
    queryFn: ({ signal }) => getNftDetail(nftId, signal),
    enabled: Boolean(nftId),
  })
}

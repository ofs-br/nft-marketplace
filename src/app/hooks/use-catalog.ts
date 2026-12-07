import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getCatalogFacets, listNfts } from '@/shared/api/catalog-client'
import type { CatalogSearch } from '@/shared/contracts/catalog'
import { queryKeys } from '@/shared/query/keys'

export function useCatalog(search: CatalogSearch) {
  const catalog = useQuery({
    queryKey: queryKeys.nfts.list(search),
    queryFn: ({ signal }) => listNfts(search, signal),
    placeholderData: keepPreviousData,
  })
  const facets = useQuery({
    queryKey: ['catalog', 'facets'] as const,
    queryFn: ({ signal }) => getCatalogFacets(signal),
    staleTime: 5 * 60_000,
  })
  return { catalog, facets }
}

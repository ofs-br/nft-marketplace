import { catalogFacetsResponseSchema, catalogListResponseSchema, nftDetailSchema, normalizeCatalogSearch, type CatalogSearch } from '@/shared/contracts/catalog'
import { http, parseResponse } from './http'

export async function listNfts(search: CatalogSearch, signal?: AbortSignal) {
  const params = normalizeCatalogSearch(search)
  const response = await http.get('/nfts', { params, signal })
  return parseResponse(catalogListResponseSchema, response.data)
}

export async function getNftDetail(id: string, signal?: AbortSignal) {
  const response = await http.get(`/nfts/${encodeURIComponent(id)}`, { signal })
  return parseResponse(nftDetailSchema, response.data)
}

export async function getCatalogFacets(signal?: AbortSignal) {
  const response = await http.get('/catalog/facets', { signal })
  return parseResponse(catalogFacetsResponseSchema, response.data)
}

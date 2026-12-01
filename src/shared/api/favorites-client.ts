import { favoritesListResponseSchema } from '@/shared/contracts/favorites'
import { http, parseResponse } from './http'

export async function listFavorites(signal?: AbortSignal) {
  const response = await http.get('/favorites', { signal })
  return parseResponse(favoritesListResponseSchema, response.data)
}

export async function addFavorite(nftId: string) {
  await http.put(`/favorites/${encodeURIComponent(nftId)}`)
}

export async function removeFavorite(nftId: string) {
  await http.delete(`/favorites/${encodeURIComponent(nftId)}`)
}

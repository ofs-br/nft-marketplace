import { http, HttpResponse } from 'msw'
import { favoritesListResponseSchema } from '@/shared/contracts/favorites'
import { applyScenarioNetwork } from '@/mocks/lib/network'
import { handleApi } from '@/mocks/lib/responses'
import { addFavorite, listFavorites, removeFavorite } from '@/mocks/services/favorites'

export const favoritesHandlers = [
  http.get('/api/favorites', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() =>
      HttpResponse.json(favoritesListResponseSchema.parse({ items: listFavorites(request) })),
    )
  }),

  http.put('/api/favorites/:nftId', async ({ request, params }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() => {
      addFavorite(request, String(params.nftId))
      return new HttpResponse(null, { status: 204 })
    })
  }),

  http.delete('/api/favorites/:nftId', async ({ request, params }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() => {
      removeFavorite(request, String(params.nftId))
      return new HttpResponse(null, { status: 204 })
    })
  }),
]

import { http, HttpResponse } from 'msw'
import {
  catalogListResponseSchema,
  catalogSearchSchema,
  nftDetailSchema,
  normalizeCatalogSearch,
  type CatalogSearchNormalized,
} from '@/shared/contracts/catalog'
import { getScenarioConfig } from '@/mocks/scenarios'
import { applyScenarioNetwork } from '@/mocks/lib/network'
import { ethParam, intParam, listParam } from '@/mocks/lib/request'
import { handleApi } from '@/mocks/lib/responses'
import { validationError } from '@/mocks/lib/errors'
import { getActiveScenario, getDb } from '@/mocks/db/store'
import { listCatalog, paginateCatalog, requireNft, toDetail } from '@/mocks/services/catalog'

function parseCatalogSearch(url: URL): CatalogSearchNormalized {
  const candidate = {
    q: url.searchParams.get('q') ?? undefined,
    categories: listParam(url, 'categories'),
    collections: listParam(url, 'collections'),
    status: listParam(url, 'status'),
    priceMin: ethParam(url, 'priceMin'),
    priceMax: ethParam(url, 'priceMax'),
    sort: url.searchParams.get('sort') ?? undefined,
    page: intParam(url, 'page', 1),
  }

  const parsed = catalogSearchSchema.safeParse(candidate)
  if (!parsed.success) {
    throw validationError(
      'Invalid catalog search parameters',
      parsed.error.issues.map((issue) => ({
        field: issue.path.join('.') || undefined,
        code: issue.code,
        message: issue.message,
      })),
    )
  }

  return normalizeCatalogSearch(parsed.data)
}

export const catalogHandlers = [
  http.get('/api/nfts', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() => {
      const search = parseCatalogSearch(new URL(request.url))
      const scenario = getScenarioConfig(getActiveScenario())
      const items = scenario.emptyCatalog ? [] : listCatalog(search)
      const response = paginateCatalog(items, search.page)
      return HttpResponse.json(catalogListResponseSchema.parse(response))
    })
  }),

  http.get('/api/nfts/:nftId', async ({ request, params }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() => {
      const nftId = String(params.nftId)
      const nft = requireNft(nftId)
      return HttpResponse.json(nftDetailSchema.parse(toDetail(nft)))
    })
  }),

  http.get('/api/catalog/facets', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() => {
      const db = getDb()
      const visible = Object.values(db.nfts).filter((nft) => nft.status !== 'draft' && nft.status !== 'archived')
      return HttpResponse.json({
        categories: [...new Set(visible.map((nft) => nft.category))].sort(),
        collections: [...new Set(visible.map((nft) => nft.collection))].sort(),
        statuses: [...new Set(Object.values(db.nfts).map((nft) => nft.status))].sort(),
      })
    })
  }),
]

import { beforeEach, describe, expect, it } from 'vitest'
import { getDb, resetMockState } from '@/mocks/db/store'
import { catalogFacets, listCatalog, paginateCatalog } from '@/mocks/services/catalog'
import { catalogSearchSchema, normalizeCatalogSearch } from '@/shared/contracts/catalog'

describe('catalog fixtures and search', () => {
  beforeEach(() => {
    resetMockState('happy-path')
  })

  it('normalizes search params and resets page at caller', () => {
    const parsed = catalogSearchSchema.parse({
      q: '  Aurora ',
      categories: ['Arte digital', 'Arte digital', 'Música'],
      networks: ['Ethereum'],
      sort: 'recent',
      page: 2,
      pageSize: 9,
    })
    const normalized = normalizeCatalogSearch(parsed)
    expect(normalized).toMatchObject({
      q: 'Aurora',
      categories: ['Arte digital', 'Música'],
      networks: ['Ethereum'],
      sort: 'recent',
      page: 2,
      pageSize: 9,
    })
  })

  it('exposes Pencil collections and networks in fixtures/facets', () => {
    const facets = catalogFacets()
    expect(facets.categories).toEqual([
      'Arte 3D',
      'Arte digital',
      'Assinaturas',
      'Colecionáveis',
      'Fotografia',
      'Generativa',
      'Jogos',
      'Música',
      'Utilidade',
    ])
    expect(facets.networks).toEqual(['Ethereum', 'Polygon', 'Solana'])
    expect(facets.total).toBe(12)
    expect(facets.categoryCounts.find((c) => c.value === 'Arte digital')?.count).toBe(1)
  })

  it('filters, sorts and paginates catalog items from fixtures', () => {
    const db = getDb()
    expect(Object.keys(db.nfts)).toHaveLength(12)

    const filtered = listCatalog(normalizeCatalogSearch(catalogSearchSchema.parse({ categories: ['Fotografia'], sort: 'price_asc', page: 1 })))
    expect(filtered.map((n) => n.name)).toEqual(['Neon District Runner', 'Aurora Veil'])
    expect(filtered.every((n) => n.category === 'Fotografia')).toBe(true)

    const popular = listCatalog(normalizeCatalogSearch(catalogSearchSchema.parse({ sort: 'popular', page: 1 })))
    expect(popular[0]?.name).toBe('Aurora Genesis')

    const page = paginateCatalog(popular, 2, 9)
    expect(page.page).toBe(2)
    expect(page.totalPages).toBe(2)
    expect(page.items).toHaveLength(3)
  })
})

import { createSeedData } from '@/mocks/fixtures'

describe('featured fixtures', () => {
  it('marks exactly three NFTs as destaque', () => {
    const { nfts } = createSeedData()
    const featured = Object.values(nfts).filter((nft) => nft.destaque)
    expect(featured).toHaveLength(3)
    expect(featured.map((nft) => nft.id).sort()).toEqual(['nft_01', 'nft_04', 'nft_07'])
  })
})

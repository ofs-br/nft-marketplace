import type { NftDetail, NftEdition, NftSummary } from '@/shared/contracts/catalog'
import type { CatalogSearchNormalized } from '@/shared/contracts/catalog'
import { compareEth } from '@/shared/lib/money'
import { getDb } from '@/mocks/db/store'
import { notFound } from '@/mocks/lib/errors'
import type { EditionRecord, NftRecord } from '@/mocks/db/types'

export const CATALOG_PAGE_SIZE = 9

export function listEditions(nftId: string): EditionRecord[] {
  return Object.values(getDb().editions).filter((edition) => edition.nftId === nftId)
}

function editionPrice(edition: EditionRecord) {
  return edition.priceEth
}

export function summarize(nft: NftRecord): NftSummary {
  const editions = listEditions(nft.id)
  const available = editions.filter((edition) => edition.availableQty > 0)
  const pricedCandidates = available.length ? available : editions
  const priceEth = pricedCandidates.reduce<string | undefined>((lowest, edition) => {
    if (lowest === undefined) return editionPrice(edition)
    return compareEth(editionPrice(edition), lowest) < 0 ? editionPrice(edition) : lowest
  }, undefined)
  const availableQty = editions.reduce((total, edition) => total + edition.availableQty, 0)
  const status = nft.status === 'available' && availableQty === 0 ? 'sold_out' : nft.status

  return {
    id: nft.id,
    slug: nft.slug,
    name: nft.name,
    description: nft.description,
    collection: nft.collection,
    category: nft.category,
    network: nft.network,
    imageUrl: nft.imageUrl,
    status,
    createdAt: nft.createdAt,
    priceEth: priceEth ?? '0',
    availableQty,
    destaque: nft.destaque,
  }
}

export function toEdition(edition: EditionRecord): NftEdition {
  return {
    id: edition.id,
    nftId: edition.nftId,
    label: edition.label,
    priceEth: edition.priceEth,
    availableQty: edition.availableQty,
    maxPerOrder: edition.maxPerOrder,
  }
}

export function toDetail(nft: NftRecord): NftDetail {
  return {
    ...summarize(nft),
    gallery: nft.gallery,
    editions: listEditions(nft.id)
      .sort((left, right) => compareEth(left.priceEth, right.priceEth))
      .map(toEdition),
  }
}

export function findNft(id: string): NftRecord | undefined {
  return getDb().nfts[id]
}

export function requireNft(id: string): NftRecord {
  const nft = findNft(id)
  if (!nft) throw notFound(`NFT ${id} was not found`)
  return nft
}

export function requireEdition(editionId: string): EditionRecord {
  const edition = getDb().editions[editionId]
  if (!edition) throw notFound(`Edition ${editionId} was not found`)
  return edition
}

function matchesQuery(nft: NftRecord, q: string | undefined) {
  if (!q) return true
  const needle = q.toLowerCase()
  return [nft.name, nft.collection, nft.category, nft.description].some((value) =>
    value.toLowerCase().includes(needle),
  )
}

export function listCatalog(search: CatalogSearchNormalized): NftSummary[] {
  const db = getDb()
  const selectedStatuses = search.status
  const includeHidden = selectedStatuses !== undefined

  return Object.values(db.nfts)
    .filter((nft) => includeHidden || (nft.status !== 'draft' && nft.status !== 'archived'))
    .filter((nft) => matchesQuery(nft, search.q))
    .filter((nft) => !search.categories || search.categories.includes(nft.category))
    .filter((nft) => !search.collections || search.collections.includes(nft.collection))
    .filter((nft) => !search.networks || search.networks.includes(nft.network))
    .map((nft) => summarize(nft))
    .filter((nft) => !selectedStatuses || selectedStatuses.includes(nft.status))
    .filter((nft) => {
      if (search.priceMin && compareEth(nft.priceEth, search.priceMin) < 0) return false
      if (search.priceMax && compareEth(nft.priceEth, search.priceMax) > 0) return false
      return true
    })
    .sort((left, right) => {
      switch (search.sort) {
        case 'price_asc':
          return compareEth(left.priceEth, right.priceEth) || left.name.localeCompare(right.name)
        case 'price_desc':
          return compareEth(right.priceEth, left.priceEth) || left.name.localeCompare(right.name)
        case 'popular':
          return (
            (getDb().nfts[right.id]?.popularity ?? 0) - (getDb().nfts[left.id]?.popularity ?? 0) ||
            left.name.localeCompare(right.name)
          )
        case 'recent':
        default:
          return right.createdAt.localeCompare(left.createdAt) || left.name.localeCompare(right.name)
      }
    })
}

export function paginateCatalog(items: NftSummary[], page: number, pageSize = CATALOG_PAGE_SIZE) {
  const safePageSize = Number.isInteger(pageSize) && pageSize > 0 ? pageSize : CATALOG_PAGE_SIZE
  const total = items.length
  const totalPages = Math.ceil(total / safePageSize)
  const safePage = totalPages === 0 ? 1 : Math.min(page, totalPages)
  const start = (safePage - 1) * safePageSize
  return {
    items: items.slice(start, start + safePageSize),
    page: safePage,
    pageSize: safePageSize,
    total,
    totalPages,
  }
}

function toFacetCounts(values: string[]) {
  const counts = new Map<string, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([value, count]) => ({ value, count }))
}

export function catalogFacets() {
  const db = getDb()
  const visible = Object.values(db.nfts)
    .filter((nft) => nft.status !== 'draft' && nft.status !== 'archived')
    .map((nft) => summarize(nft))
  const allStatuses = Object.values(db.nfts).map((nft) => summarize(nft).status)
  const prices = visible.map((nft) => nft.priceEth)
  const min = prices.reduce((lowest, price) => (compareEth(price, lowest) < 0 ? price : lowest), prices[0] ?? '0')
  const max = prices.reduce((highest, price) => (compareEth(price, highest) > 0 ? price : highest), prices[0] ?? '0')

  return {
    categories: [...new Set(visible.map((nft) => nft.category))].sort(),
    collections: [...new Set(visible.map((nft) => nft.collection))].sort(),
    networks: [...new Set(visible.map((nft) => nft.network))].sort(),
    statuses: [...new Set(allStatuses)].sort(),
    categoryCounts: toFacetCounts(visible.map((nft) => nft.category)),
    collectionCounts: toFacetCounts(visible.map((nft) => nft.collection)),
    networkCounts: toFacetCounts(visible.map((nft) => nft.network)) as Array<{ value: NftSummary['network']; count: number }>,
    statusCounts: toFacetCounts(allStatuses),
    priceRange: { min, max },
    total: visible.length,
  }
}

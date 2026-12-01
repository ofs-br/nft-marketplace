import { z } from 'zod'
import { ethStringSchema, idSchema, isoDateSchema, quantitySchema } from './common'

export const catalogSortSchema = z.enum(['recent', 'price_asc', 'price_desc', 'popular'])
export type CatalogSort = z.infer<typeof catalogSortSchema>

export const catalogSearchSchema = z.object({
  q: z.string().trim().min(1).optional(),
  categories: z.array(z.string().min(1)).optional(),
  collections: z.array(z.string().min(1)).optional(),
  status: z.array(z.string().min(1)).optional(),
  priceMin: ethStringSchema.optional(),
  priceMax: ethStringSchema.optional(),
  sort: catalogSortSchema.optional(),
  page: z.number().int().min(1).catch(1).default(1),
})

export type CatalogSearch = z.infer<typeof catalogSearchSchema>

export interface CatalogSearchNormalized {
  q?: string
  categories?: string[]
  collections?: string[]
  status?: string[]
  priceMin?: string
  priceMax?: string
  sort?: CatalogSort
  page: number
}

function normalizeStringArray(values?: string[]) {
  if (!values?.length) return undefined
  const normalized = [...new Set(values.map((v) => v.trim()).filter(Boolean))].sort()
  return normalized.length ? normalized : undefined
}

export function normalizeCatalogSearch(search: CatalogSearch): CatalogSearchNormalized {
  const q = search.q?.trim()
  return {
    q: q ? q : undefined,
    categories: normalizeStringArray(search.categories),
    collections: normalizeStringArray(search.collections),
    status: normalizeStringArray(search.status),
    priceMin: search.priceMin,
    priceMax: search.priceMax,
    sort: search.sort,
    page: search.page ?? 1,
  }
}

export const nftStatusSchema = z.enum(['available', 'sold_out', 'draft', 'archived'])
export type NftStatus = z.infer<typeof nftStatusSchema>

export const nftEditionSchema = z.object({
  id: idSchema,
  nftId: idSchema,
  label: z.string(),
  priceEth: ethStringSchema,
  availableQty: z.number().int().nonnegative(),
  maxPerOrder: quantitySchema,
})

export type NftEdition = z.infer<typeof nftEditionSchema>

export const nftSummarySchema = z.object({
  id: idSchema,
  slug: z.string(),
  name: z.string(),
  description: z.string().optional(),
  collection: z.string(),
  category: z.string(),
  imageUrl: z.string().url().or(z.string().startsWith('/')),
  status: nftStatusSchema,
  createdAt: isoDateSchema,
  priceEth: ethStringSchema,
  availableQty: z.number().int().nonnegative(),
})

export type NftSummary = z.infer<typeof nftSummarySchema>

export const nftDetailSchema = nftSummarySchema.extend({
  gallery: z.array(z.string().url().or(z.string().startsWith('/'))),
  editions: z.array(nftEditionSchema),
})

export type NftDetail = z.infer<typeof nftDetailSchema>

export const catalogListResponseSchema = z.object({
  items: z.array(nftSummarySchema),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().min(0),
})

export type CatalogListResponse = z.infer<typeof catalogListResponseSchema>

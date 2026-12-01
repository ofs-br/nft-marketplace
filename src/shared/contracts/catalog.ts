import { z } from 'zod'
import { ethStringSchema } from './common'

export const catalogSearchSchema = z.object({
  q: z.string().optional(),
  categories: z.array(z.string()).optional(),
  collections: z.array(z.string()).optional(),
  status: z.array(z.string()).optional(),
  priceMin: ethStringSchema.optional(),
  priceMax: ethStringSchema.optional(),
  sort: z.enum(['recent', 'price_asc', 'price_desc', 'popular']).optional(),
  page: z.number().int().min(1).optional().default(1),
})

export type CatalogSearch = z.infer<typeof catalogSearchSchema>

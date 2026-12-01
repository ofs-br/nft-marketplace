import { z } from 'zod'
import { idSchema, isoDateSchema } from './common'
import { nftSummarySchema } from './catalog'

export const favoriteSchema = z.object({
  userId: idSchema,
  nftId: idSchema,
  createdAt: isoDateSchema,
})

export type Favorite = z.infer<typeof favoriteSchema>

export const favoritesListResponseSchema = z.object({
  items: z.array(nftSummarySchema),
})

export type FavoritesListResponse = z.infer<typeof favoritesListResponseSchema>

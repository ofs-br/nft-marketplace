import { z } from 'zod'
import { ethStringSchema } from './common'

export const nftUpdatedEventSchema = z.object({
  id: z.string(),
  type: z.literal('nft.updated'),
  version: z.number().int().nonnegative(),
  occurredAt: z.string(),
  resource: z.object({
    kind: z.literal('nft'),
    nftId: z.string(),
    editionId: z.string().optional(),
  }),
  payload: z.object({
    priceEth: ethStringSchema.optional(),
    availableQty: z.number().int().nonnegative().optional(),
    status: z.string().optional(),
  }),
})

export const orderUpdatedEventSchema = z.object({
  id: z.string(),
  type: z.literal('order.updated'),
  version: z.number().int().nonnegative(),
  occurredAt: z.string(),
  resource: z.object({
    kind: z.literal('order'),
    orderId: z.string(),
    userId: z.string(),
  }),
  payload: z.object({
    status: z.enum(['pending', 'confirmed', 'refused']),
    txRef: z.string().optional(),
  }),
})

export type NftUpdatedEvent = z.infer<typeof nftUpdatedEventSchema>
export type OrderUpdatedEvent = z.infer<typeof orderUpdatedEventSchema>

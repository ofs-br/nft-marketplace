import { z } from 'zod'
import { ethStringSchema, idSchema, isoDateSchema } from './common'

export const nftUpdatedEventSchema = z.object({
  id: idSchema,
  type: z.literal('nft.updated'),
  version: z.number().int().nonnegative(),
  occurredAt: isoDateSchema,
  resource: z.object({
    kind: z.literal('nft'),
    nftId: idSchema,
    editionId: idSchema.optional(),
  }),
  payload: z.object({
    priceEth: ethStringSchema.optional(),
    availableQty: z.number().int().nonnegative().optional(),
    status: z.string().optional(),
  }),
})

export const orderStatusSchema = z.enum(['pending', 'confirmed', 'refused'])
export type OrderStatus = z.infer<typeof orderStatusSchema>

export const orderUpdatedEventSchema = z.object({
  id: idSchema,
  type: z.literal('order.updated'),
  version: z.number().int().nonnegative(),
  occurredAt: isoDateSchema,
  resource: z.object({
    kind: z.literal('order'),
    orderId: idSchema,
    userId: idSchema,
  }),
  payload: z.object({
    status: orderStatusSchema,
    txRef: z.string().optional(),
  }),
})

export const realtimeEventSchema = z.discriminatedUnion('type', [nftUpdatedEventSchema, orderUpdatedEventSchema])

export type NftUpdatedEvent = z.infer<typeof nftUpdatedEventSchema>
export type OrderUpdatedEvent = z.infer<typeof orderUpdatedEventSchema>
export type RealtimeEvent = z.infer<typeof realtimeEventSchema>

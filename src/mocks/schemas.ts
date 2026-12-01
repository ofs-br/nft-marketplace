import { z } from 'zod'
import { ethStringSchema, idSchema } from '@/shared/contracts/common'
import { nftStatusSchema } from '@/shared/contracts/catalog'
import { orderStatusSchema } from '@/shared/contracts/events'
import { scenarios } from './scenarios'

export const scenarioIdSchema = z.enum(scenarios)

export const scenarioRequestSchema = z.object({
  scenario: scenarioIdSchema,
})

export const resetRequestSchema = z.object({
  scenario: scenarioIdSchema.optional(),
})

export const nftUpdateRequestSchema = z.object({
  nftId: idSchema,
  editionId: idSchema.optional(),
  priceEth: ethStringSchema.optional(),
  availableQty: z.number().int().nonnegative().optional(),
  status: nftStatusSchema.optional(),
})

export const orderUpdateRequestSchema = z.object({
  orderId: idSchema,
  status: orderStatusSchema,
  txRef: z.string().min(1).optional(),
})

export type ScenarioRequest = z.infer<typeof scenarioRequestSchema>
export type ResetRequest = z.infer<typeof resetRequestSchema>
export type NftUpdateRequest = z.infer<typeof nftUpdateRequestSchema>
export type OrderUpdateRequest = z.infer<typeof orderUpdateRequestSchema>

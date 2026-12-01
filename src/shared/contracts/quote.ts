import { z } from 'zod'
import { ethStringSchema, idSchema, isoDateSchema, quantitySchema } from './common'

export const quoteCouponStatusSchema = z.enum(['valid', 'invalid', 'expired'])
export type QuoteCouponStatus = z.infer<typeof quoteCouponStatusSchema>

export const quoteItemSchema = z.object({
  nftId: idSchema,
  editionId: idSchema,
  quantity: quantitySchema,
  unitPriceEth: ethStringSchema,
  lineTotalEth: ethStringSchema,
})

export type QuoteItem = z.infer<typeof quoteItemSchema>

export const quoteRequestSchema = z.object({
  couponCode: z.string().trim().min(1).optional(),
})

export type QuoteRequest = z.infer<typeof quoteRequestSchema>

export const quoteSchema = z.object({
  cartId: idSchema,
  currency: z.literal('ETH'),
  subtotalEth: ethStringSchema,
  discountEth: ethStringSchema,
  networkFeeEth: ethStringSchema,
  totalEth: ethStringSchema,
  coupon: z
    .object({
      code: z.string(),
      status: quoteCouponStatusSchema,
    })
    .optional(),
  items: z.array(quoteItemSchema),
  expiresAt: isoDateSchema,
  version: z.number().int().nonnegative(),
})

export type Quote = z.infer<typeof quoteSchema>

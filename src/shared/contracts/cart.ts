import { z } from 'zod'
import { ethStringSchema, idSchema, isoDateSchema, quantitySchema } from './common'

export const cartScopeSchema = z.object({
  userId: idSchema.optional(),
  guestId: idSchema.optional(),
})

export type CartScope = z.infer<typeof cartScopeSchema>

export const cartItemSchema = z.object({
  id: idSchema,
  nftId: idSchema,
  editionId: idSchema,
  quantity: quantitySchema,
  unitPriceEth: ethStringSchema.optional(),
})

export type CartItem = z.infer<typeof cartItemSchema>

export const cartSchema = z.object({
  id: idSchema,
  scope: cartScopeSchema,
  items: z.array(cartItemSchema),
  couponCode: z.string().optional(),
  updatedAt: isoDateSchema,
})

export type Cart = z.infer<typeof cartSchema>

export const addCartItemRequestSchema = z.object({
  nftId: idSchema,
  editionId: idSchema,
  quantity: quantitySchema,
})

export type AddCartItemRequest = z.infer<typeof addCartItemRequestSchema>

export const updateCartItemRequestSchema = z.object({
  quantity: quantitySchema,
})

export type UpdateCartItemRequest = z.infer<typeof updateCartItemRequestSchema>

import { z } from 'zod'
import { idSchema } from './common'

export const walletSchema = z.object({
  id: idSchema,
  userId: idSchema,
  label: z.string().min(1),
  address: z.string().min(1),
  network: z.string().min(1),
  isPrimary: z.boolean(),
})

export type Wallet = z.infer<typeof walletSchema>

export const createWalletRequestSchema = z.object({
  label: z.string().min(1),
  address: z.string().min(1),
  network: z.string().min(1),
  isPrimary: z.boolean().optional(),
})

export type CreateWalletRequest = z.infer<typeof createWalletRequestSchema>

export const updateWalletRequestSchema = createWalletRequestSchema.partial()
export type UpdateWalletRequest = z.infer<typeof updateWalletRequestSchema>

export const walletsListResponseSchema = z.object({
  items: z.array(walletSchema),
})

export type WalletsListResponse = z.infer<typeof walletsListResponseSchema>

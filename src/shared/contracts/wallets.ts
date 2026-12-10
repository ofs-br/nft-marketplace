import { z } from 'zod'
import { idSchema } from './common'

/**
 * Network and wallet type are closed lists because the address validation and
 * the checkout selector both depend on the network family (EVM vs Solana).
 */
export const walletNetworkSchema = z.enum(['Ethereum', 'Polygon', 'Solana'])
export type WalletNetwork = z.infer<typeof walletNetworkSchema>

export const walletTypeSchema = z.enum(['self-custody', 'custodial', 'hardware'])
export type WalletType = z.infer<typeof walletTypeSchema>

const evmAddressPattern = /^0x[a-fA-F0-9]{40}$/
const solanaAddressPattern = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/

export function isValidWalletAddress(network: WalletNetwork, address: string) {
  const value = address.trim()
  if (!value) return false
  if (network === 'Solana') return solanaAddressPattern.test(value)
  return evmAddressPattern.test(value)
}

export function walletAddressMessage(network: WalletNetwork) {
  return network === 'Solana'
    ? 'Informe um endereço Solana válido (base58, 32 a 44 caracteres).'
    : 'Informe um endereço Ethereum/Polygon válido (0x seguido de 40 caracteres hexadecimais).'
}

export const walletSchema = z.object({
  id: idSchema,
  userId: idSchema,
  label: z.string().min(1),
  nickname: z.string().min(1).optional(),
  address: z.string().min(1),
  network: walletNetworkSchema,
  profileName: z.string().min(1).optional(),
  secondaryAddress: z.string().optional(),
  walletType: walletTypeSchema.optional(),
  referralCode: z.string().min(1).optional(),
  email: z.email().optional(),
  ensName: z.string().min(1).optional(),
  isPrimary: z.boolean(),
})

export type Wallet = z.infer<typeof walletSchema>

const walletPayloadSchema = z.object({
  label: z.string().min(1),
  nickname: z.string().min(1).optional(),
  address: z.string().min(1),
  network: walletNetworkSchema,
  profileName: z.string().min(1).optional(),
  secondaryAddress: z.string().optional(),
  walletType: walletTypeSchema.optional(),
  referralCode: z.string().min(1).optional(),
  email: z.email().optional(),
  ensName: z.string().min(1).optional(),
  isPrimary: z.boolean().optional(),
})

export const createWalletRequestSchema = walletPayloadSchema.superRefine((wallet, context) => {
  if (!isValidWalletAddress(wallet.network, wallet.address)) {
    context.addIssue({
      code: 'custom',
      path: ['address'],
      message: walletAddressMessage(wallet.network),
    })
  }
})

export type CreateWalletRequest = z.infer<typeof walletPayloadSchema>

const walletUpdatePayloadSchema = walletPayloadSchema.partial()

export const updateWalletRequestSchema = walletUpdatePayloadSchema.superRefine((wallet, context) => {
  if (wallet.network !== undefined && wallet.address !== undefined && !isValidWalletAddress(wallet.network, wallet.address)) {
    context.addIssue({
      code: 'custom',
      path: ['address'],
      message: walletAddressMessage(wallet.network),
    })
  }
})
export type UpdateWalletRequest = z.infer<typeof walletUpdatePayloadSchema>

export const walletsListResponseSchema = z.object({
  items: z.array(walletSchema),
})

export type WalletsListResponse = z.infer<typeof walletsListResponseSchema>

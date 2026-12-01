import { createWalletRequestSchema, updateWalletRequestSchema, walletSchema, walletsListResponseSchema, type CreateWalletRequest, type UpdateWalletRequest } from '@/shared/contracts/wallets'
import { http, parseResponse } from './http'

export async function listWallets(signal?: AbortSignal) {
  const response = await http.get('/wallets', { signal })
  return parseResponse(walletsListResponseSchema, response.data)
}

export async function createWallet(input: CreateWalletRequest) {
  const response = await http.post('/wallets', createWalletRequestSchema.parse(input))
  return parseResponse(walletSchema, response.data)
}

export async function updateWallet(walletId: string, input: UpdateWalletRequest) {
  const response = await http.patch(`/wallets/${encodeURIComponent(walletId)}`, updateWalletRequestSchema.parse(input))
  return parseResponse(walletSchema, response.data)
}

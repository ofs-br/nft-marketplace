import type { WalletNetwork } from '@/shared/contracts/wallets'

export type WalletProviderId = 'metamask' | 'walletconnect' | 'coinbase'

export interface WalletProvider {
  id: WalletProviderId
  label: string
  mark: string
  network: WalletNetwork
  address: string
}

/**
 * Browser wallet extensions are out of scope, so connecting returns one
 * deterministic account per provider. The address is only used for this order
 * and is never persisted as a registered wallet.
 */
export const walletProviders: WalletProvider[] = [
  {
    id: 'walletconnect',
    label: 'WalletConnect',
    mark: 'W',
    network: 'Polygon',
    address: '0xb0b1111111111111111111111111111111111111',
  },
  {
    id: 'metamask',
    label: 'MetaMask',
    mark: 'M',
    network: 'Ethereum',
    address: '0x4E7A1C0000000000000000000000000000000000',
  },
  {
    id: 'coinbase',
    label: 'Coinbase Wallet',
    mark: 'C',
    network: 'Ethereum',
    address: '0xc012222222222222222222222222222222222222',
  },
]

export function findWalletProvider(id: WalletProviderId) {
  return walletProviders.find((provider) => provider.id === id)
}

import type { CatalogNetwork, NftStatus } from '@/shared/contracts/catalog'
import type { OrderStatus } from '@/shared/contracts/events'
import type { CheckoutWallet } from '@/shared/contracts/orders'
import type { QuoteCouponStatus } from '@/shared/contracts/quote'
import type { WalletNetwork, WalletType } from '@/shared/contracts/wallets'
import type { ScenarioId } from '@/mocks/scenarios'

export interface UserRecord {
  id: string
  name: string
  email: string
  /** Lightweight mock-only hash. Never used for real authentication. */
  passwordHash: string
  avatarUrl?: string
  createdAt: string
}

export interface SessionRecord {
  token: string
  userId: string
  createdAt: string
  expiresAt: string
}

export interface NftRecord {
  id: string
  slug: string
  name: string
  description: string
  collection: string
  category: string
  network: CatalogNetwork
  imageUrl: string
  gallery: string[]
  status: NftStatus
  createdAt: string
  popularity: number
  destaque: boolean
}

export interface EditionRecord {
  id: string
  nftId: string
  label: string
  priceEth: string
  availableQty: number
  maxPerOrder: number
}

export interface FavoriteRecord {
  userId: string
  nftId: string
  createdAt: string
}

export interface CartItemRecord {
  id: string
  nftId: string
  editionId: string
  quantity: number
}

export interface CartRecord {
  id: string
  userId?: string
  guestId?: string
  items: CartItemRecord[]
  couponCode?: string
  updatedAt: string
}

export interface QuoteItemRecord {
  nftId: string
  editionId: string
  quantity: number
  unitPriceEth: string
  lineTotalEth: string
}

export interface QuoteRecord {
  cartId: string
  currency: 'ETH'
  subtotalEth: string
  discountEth: string
  networkFeeEth: string
  totalEth: string
  coupon?: { code: string; status: QuoteCouponStatus }
  items: QuoteItemRecord[]
  expiresAt: string
  version: number
  createdAt: string
  /** Fingerprint of cart items + current prices when the quote was issued. */
  cartFingerprint: string
}

export interface OrderItemRecord {
  nftId: string
  editionId: string
  name: string
  imageUrl: string
  quantity: number
  unitPriceEth: string
  lineTotalEth: string
}

export interface OrderRecord {
  id: string
  userId: string
  status: OrderStatus
  items: OrderItemRecord[]
  subtotalEth: string
  discountEth: string
  networkFeeEth: string
  totalEth: string
  wallet: CheckoutWallet
  txRef?: string
  createdAt: string
  updatedAt: string
  idempotencyKey: string
  payloadFingerprint: string
  quoteVersion: number
}

export interface WalletRecord {
  id: string
  userId: string
  label: string
  nickname?: string
  address: string
  network: WalletNetwork
  profileName?: string
  secondaryAddress?: string
  walletType?: WalletType
  referralCode?: string
  email?: string
  ensName?: string
  isPrimary: boolean
}

export interface ProfileRecord {
  userId: string
  name: string
  username?: string
  email: string
  phone?: string
  ensName?: string
  walletNickname?: string
  avatarUrl?: string
  bio?: string
  updatedAt?: string
}

export type CouponType = 'percent' | 'fixed'

export interface CouponRecord {
  code: string
  type: CouponType
  /** Percent value (e.g. "10") or fixed ETH amount. */
  value: string
  expiresAt: string
}

export interface IdempotencyRecord {
  key: string
  userId: string
  fingerprint: string
  orderId: string
  timesServed: number
}

export interface MockDb {
  schemaVersion: number
  scenario: ScenarioId
  seededAt: string
  counters: Record<string, number>
  users: Record<string, UserRecord>
  sessions: Record<string, SessionRecord>
  nfts: Record<string, NftRecord>
  editions: Record<string, EditionRecord>
  favorites: Record<string, FavoriteRecord>
  carts: Record<string, CartRecord>
  quotes: Record<string, QuoteRecord>
  orders: Record<string, OrderRecord>
  wallets: Record<string, WalletRecord>
  profiles: Record<string, ProfileRecord>
  coupons: Record<string, CouponRecord>
  /** Keyed by `${userId}:${idempotencyKey}`. */
  idempotency: Record<string, IdempotencyRecord>
  /** Monotonic version per event resource, e.g. `nft:nft_01`. */
  eventVersions: Record<string, number>
}

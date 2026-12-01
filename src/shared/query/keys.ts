import { normalizeCatalogSearch, type CatalogSearch, type CatalogSearchNormalized } from '@/shared/contracts/catalog'

export type CartScopeKey = { userId: string } | { guestId: string }

export function cartScopeKey(scope: { userId?: string; guestId?: string }): CartScopeKey {
  if (scope.userId) return { userId: scope.userId }
  if (scope.guestId) return { guestId: scope.guestId }
  throw new Error('Cart scope requires userId or guestId')
}

export const queryKeys = {
  auth: {
    all: () => ['auth'] as const,
    session: () => ['auth', 'session'] as const,
  },
  nfts: {
    all: () => ['nfts'] as const,
    lists: () => ['nfts', 'list'] as const,
    list: (search: CatalogSearch | CatalogSearchNormalized) =>
      ['nfts', 'list', 'page' in search && !('categories' in search) ? search : normalizeCatalogSearch(search as CatalogSearch)] as const,
    details: () => ['nfts', 'detail'] as const,
    detail: (id: string) => ['nfts', 'detail', id] as const,
  },
  favorites: {
    all: () => ['favorites'] as const,
    list: (userId: string) => ['favorites', 'list', userId] as const,
  },
  cart: {
    all: () => ['cart'] as const,
    current: (scope: { userId?: string; guestId?: string }) => ['cart', 'current', cartScopeKey(scope)] as const,
  },
  quote: {
    all: () => ['quote'] as const,
    current: (cartId: string, coupon?: string | null) => ['quote', 'current', cartId, coupon ?? null] as const,
  },
  orders: {
    all: () => ['orders'] as const,
    detail: (userId: string, orderId: string) => ['orders', 'detail', userId, orderId] as const,
  },
  profile: {
    all: () => ['profile'] as const,
    current: (userId: string) => ['profile', 'current', userId] as const,
  },
  wallets: {
    all: () => ['wallets'] as const,
    list: (userId: string) => ['wallets', 'list', userId] as const,
  },
} as const

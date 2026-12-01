export type CatalogSearchNormalized = {
  q?: string
  categories?: string[]
  collections?: string[]
  status?: string[]
  priceMin?: string
  priceMax?: string
  sort?: string
  page: number
}

export const queryKeys = {
  auth: {
    session: () => ['auth', 'session'] as const,
  },
  nfts: {
    list: (params: CatalogSearchNormalized) => ['nfts', 'list', params] as const,
    detail: (id: string) => ['nfts', 'detail', id] as const,
  },
  favorites: {
    list: (userId: string) => ['favorites', 'list', userId] as const,
  },
  cart: {
    current: (scope: { userId?: string; guestId?: string }) => ['cart', 'current', scope] as const,
  },
  quote: {
    current: (cartId: string, coupon?: string | null) => ['quote', 'current', cartId, coupon ?? null] as const,
  },
  orders: {
    detail: (userId: string, orderId: string) => ['orders', 'detail', userId, orderId] as const,
  },
  profile: {
    current: (userId: string) => ['profile', 'current', userId] as const,
  },
  wallets: {
    list: (userId: string) => ['wallets', 'list', userId] as const,
  },
}

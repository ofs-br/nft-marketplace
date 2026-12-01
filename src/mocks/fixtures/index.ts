/**
 * Deterministic mock fixtures. The catalog is intentionally varied enough to
 * exercise search, combined filters, sorting, pagination and availability rules.
 */
import type {
  CartRecord,
  CouponRecord,
  EditionRecord,
  FavoriteRecord,
  IdempotencyRecord,
  MockDb,
  NftRecord,
  OrderRecord,
  ProfileRecord,
  QuoteRecord,
  SessionRecord,
  UserRecord,
  WalletRecord,
} from '@/mocks/db/types'
import { hashPassword } from '@/mocks/lib/password'
import type { ScenarioId } from '@/mocks/scenarios'

export const MOCK_SCHEMA_VERSION = 1
export const SEEDED_AT = '2026-12-01T00:00:00.000Z'
export const DEMO_PASSWORD = 'password123'

interface NftSeed {
  id: string
  slug: string
  name: string
  description: string
  collection: string
  category: string
  status: NftRecord['status']
  popularity: number
  createdAt: string
  editions: Array<{ label: string; priceEth: string; availableQty: number; maxPerOrder: number }>
}

const nftSeeds: NftSeed[] = [
  {
    id: 'nft_01',
    slug: 'aurora-genesis',
    name: 'Aurora Genesis',
    description: 'The first light of the Aurora collection, captured as a generative gradient.',
    collection: 'Aurora',
    category: 'Art',
    status: 'available',
    popularity: 98,
    createdAt: '2026-11-28T10:00:00.000Z',
    editions: [
      { label: 'Standard', priceEth: '0.85', availableQty: 12, maxPerOrder: 3 },
      { label: 'Rare', priceEth: '2.4', availableQty: 2, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_02',
    slug: 'neon-district-runner',
    name: 'Neon District Runner',
    description: 'A rain-soaked courier crossing the neon skyline of the district.',
    collection: 'Neon District',
    category: 'Photography',
    status: 'available',
    popularity: 91,
    createdAt: '2026-11-24T18:30:00.000Z',
    editions: [
      { label: 'Standard', priceEth: '0.42', availableQty: 24, maxPerOrder: 5 },
      { label: 'Rare', priceEth: '1.15', availableQty: 4, maxPerOrder: 2 },
    ],
  },
  {
    id: 'nft_03',
    slug: 'terraforming-day-one',
    name: 'Terraforming: Day One',
    description: 'The first seed dropped on a new world, rendered in soft mineral tones.',
    collection: 'Terraform',
    category: 'Virtual Worlds',
    status: 'available',
    popularity: 84,
    createdAt: '2026-11-20T09:15:00.000Z',
    editions: [
      { label: 'Standard', priceEth: '1.2', availableQty: 8, maxPerOrder: 2 },
      { label: 'Founder', priceEth: '4.8', availableQty: 1, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_04',
    slug: 'chromatic-signal',
    name: 'Chromatic Signal',
    description: 'A transmission from the edge of the spectrum, decoded into color.',
    collection: 'Chromatic',
    category: 'Music',
    status: 'available',
    popularity: 77,
    createdAt: '2026-11-16T21:45:00.000Z',
    editions: [
      { label: 'Standard', priceEth: '0.18', availableQty: 40, maxPerOrder: 5 },
      { label: 'Collector', priceEth: '0.72', availableQty: 6, maxPerOrder: 3 },
    ],
  },
  {
    id: 'nft_05',
    slug: 'metabeast-cub',
    name: 'MetaBeast Cub',
    description: 'A companion beast from the first MetaBeasts hatch, curious and fierce.',
    collection: 'MetaBeasts',
    category: 'Gaming',
    status: 'available',
    popularity: 95,
    createdAt: '2026-11-12T08:00:00.000Z',
    editions: [
      { label: 'Standard', priceEth: '0.65', availableQty: 18, maxPerOrder: 4 },
      { label: 'Shiny', priceEth: '3.2', availableQty: 3, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_06',
    slug: 'echoes-of-stillness',
    name: 'Echoes of Stillness',
    description: 'A quiet landscape where sound and silence trade places.',
    collection: 'Echoes',
    category: 'Art',
    status: 'available',
    popularity: 63,
    createdAt: '2026-11-08T14:20:00.000Z',
    editions: [
      { label: 'Standard', priceEth: '0.09', availableQty: 60, maxPerOrder: 5 },
      { label: 'Artist Proof', priceEth: '0.95', availableQty: 2, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_07',
    slug: 'aurora-veil',
    name: 'Aurora Veil',
    description: 'A curtain of charged particles folding over the northern horizon.',
    collection: 'Aurora',
    category: 'Photography',
    status: 'available',
    popularity: 88,
    createdAt: '2026-11-04T19:05:00.000Z',
    editions: [
      { label: 'Standard', priceEth: '0.55', availableQty: 15, maxPerOrder: 3 },
      { label: 'Rare', priceEth: '1.75', availableQty: 2, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_08',
    slug: 'neon-alley-cat',
    name: 'Neon Alley Cat',
    description: 'The district mascot, rendered in pink and cyan street light.',
    collection: 'Neon District',
    category: 'Collectibles',
    status: 'available',
    popularity: 72,
    createdAt: '2026-10-31T23:55:00.000Z',
    editions: [
      { label: 'Standard', priceEth: '0.25', availableQty: 30, maxPerOrder: 5 },
      { label: 'Glow', priceEth: '0.99', availableQty: 5, maxPerOrder: 2 },
    ],
  },
  {
    id: 'nft_09',
    slug: 'terraforming-canopy',
    name: 'Terraforming: Canopy',
    description: 'The first forest canopy reaches for a sky that never existed before.',
    collection: 'Terraform',
    category: 'Virtual Worlds',
    status: 'available',
    popularity: 69,
    createdAt: '2026-10-27T11:10:00.000Z',
    editions: [{ label: 'Standard', priceEth: '2.05', availableQty: 6, maxPerOrder: 2 }],
  },
  {
    id: 'nft_10',
    slug: 'chromatic-bloom',
    name: 'Chromatic Bloom',
    description: 'A flower that only opens when the correct frequency is played.',
    collection: 'Chromatic',
    category: 'Music',
    status: 'available',
    popularity: 81,
    createdAt: '2026-10-23T16:40:00.000Z',
    editions: [
      { label: 'Standard', priceEth: '0.33', availableQty: 22, maxPerOrder: 4 },
      { label: 'Collector', priceEth: '1.4', availableQty: 3, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_11',
    slug: 'metabeast-alpha',
    name: 'MetaBeast Alpha',
    description: 'The alpha of the hatch, fully grown and already sold out.',
    collection: 'MetaBeasts',
    category: 'Gaming',
    status: 'sold_out',
    popularity: 99,
    createdAt: '2026-10-19T07:25:00.000Z',
    editions: [
      { label: 'Standard', priceEth: '5.5', availableQty: 0, maxPerOrder: 1 },
      { label: 'Shiny', priceEth: '9.9', availableQty: 0, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_12',
    slug: 'echoes-archive-draft',
    name: 'Echoes: Archive Draft',
    description: 'An archived study kept for provenance and reference only.',
    collection: 'Echoes',
    category: 'Art',
    status: 'archived',
    popularity: 12,
    createdAt: '2026-10-15T10:00:00.000Z',
    editions: [{ label: 'Standard', priceEth: '0.1', availableQty: 5, maxPerOrder: 1 }],
  },
]

const userSeeds: Array<Pick<UserRecord, 'id' | 'name' | 'email' | 'createdAt' | 'avatarUrl'>> = [
  {
    id: 'usr_ava',
    name: 'Ava Chen',
    email: 'ava@example.com',
    createdAt: '2026-09-01T09:00:00.000Z',
    avatarUrl: '/assets/mock/avatar-ava.svg',
  },
  {
    id: 'usr_leo',
    name: 'Leo Martins',
    email: 'leo@example.com',
    createdAt: '2026-09-12T15:30:00.000Z',
    avatarUrl: '/assets/mock/avatar-leo.svg',
  },
]

function editionRecords(nft: NftSeed): EditionRecord[] {
  return nft.editions.map((edition, index) => ({
    id: `${nft.id}_ed_${index + 1}`,
    nftId: nft.id,
    label: edition.label,
    priceEth: edition.priceEth,
    availableQty: edition.availableQty,
    maxPerOrder: edition.maxPerOrder,
  }))
}

export interface SeedData {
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
  idempotency: Record<string, IdempotencyRecord>
}

export function createSeedData(): SeedData {
  const users: Record<string, UserRecord> = {}
  const profiles: Record<string, ProfileRecord> = {}
  const wallets: Record<string, WalletRecord> = {}
  const favorites: Record<string, FavoriteRecord> = {}

  for (const seed of userSeeds) {
    users[seed.id] = { ...seed, passwordHash: hashPassword(DEMO_PASSWORD) }
    profiles[seed.id] = {
      userId: seed.id,
      name: seed.name,
      email: seed.email,
      avatarUrl: seed.avatarUrl,
      bio: seed.id === 'usr_ava' ? 'Collecting light, code and quiet landscapes.' : 'Gaming collectibles and generative art.',
      updatedAt: seed.createdAt,
    }
  }

  wallets.wal_ava_primary = {
    id: 'wal_ava_primary',
    userId: 'usr_ava',
    label: 'Ava primary',
    address: '0xA11CE00000000000000000000000000000000001',
    network: 'Ethereum',
    isPrimary: true,
  }
  wallets.wal_ava_secondary = {
    id: 'wal_ava_secondary',
    userId: 'usr_ava',
    label: 'Ava savings',
    address: '0xA11CE00000000000000000000000000000000002',
    network: 'Polygon',
    isPrimary: false,
  }
  wallets.wal_leo_primary = {
    id: 'wal_leo_primary',
    userId: 'usr_leo',
    label: 'Leo primary',
    address: '0xB0B0000000000000000000000000000000000001',
    network: 'Ethereum',
    isPrimary: true,
  }

  favorites['usr_ava:nft_01'] = { userId: 'usr_ava', nftId: 'nft_01', createdAt: '2026-11-29T10:00:00.000Z' }
  favorites['usr_ava:nft_03'] = { userId: 'usr_ava', nftId: 'nft_03', createdAt: '2026-11-29T10:05:00.000Z' }
  favorites['usr_leo:nft_02'] = { userId: 'usr_leo', nftId: 'nft_02', createdAt: '2026-11-25T12:00:00.000Z' }

  const nfts: Record<string, NftRecord> = {}
  const editions: Record<string, EditionRecord> = {}

  nftSeeds.forEach((seed, index) => {
    const imageUrl = `/assets/mock/nft-${String(index + 1).padStart(2, '0')}.svg`
    nfts[seed.id] = {
      id: seed.id,
      slug: seed.slug,
      name: seed.name,
      description: seed.description,
      collection: seed.collection,
      category: seed.category,
      imageUrl,
      gallery: [imageUrl],
      status: seed.status,
      createdAt: seed.createdAt,
      popularity: seed.popularity,
    }
    for (const edition of editionRecords(seed)) editions[edition.id] = edition
  })

  const coupons: Record<string, CouponRecord> = {
    WELCOME10: { code: 'WELCOME10', type: 'percent', value: '10', expiresAt: '2027-12-31T23:59:59.000Z' },
    FLAT5: { code: 'FLAT5', type: 'fixed', value: '0.05', expiresAt: '2027-12-31T23:59:59.000Z' },
    EXPIRED10: { code: 'EXPIRED10', type: 'percent', value: '10', expiresAt: '2025-01-01T00:00:00.000Z' },
  }

  return {
    users,
    profiles,
    wallets,
    favorites,
    nfts,
    editions,
    coupons,
    sessions: {},
    carts: {},
    quotes: {},
    orders: {},
    idempotency: {},
  }
}

export function createEmptyDb(scenario: ScenarioId): MockDb {
  const seed = createSeedData()
  return {
    schemaVersion: MOCK_SCHEMA_VERSION,
    scenario,
    seededAt: SEEDED_AT,
    counters: {},
    eventVersions: {},
    ...seed,
  }
}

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

export const MOCK_SCHEMA_VERSION = 5
export const SEEDED_AT = '2026-12-01T00:00:00.000Z'
export const DEMO_PASSWORD = 'password123'

interface NftSeed {
  id: string
  slug: string
  name: string
  description: string
  collection: string
  category: string
  network: NftRecord['network']
  status: NftRecord['status']
  popularity: number
  createdAt: string
  destaque: boolean
  editions: Array<{ label: string; priceEth: string; availableQty: number; maxPerOrder: number }>
}

const nftSeeds: NftSeed[] = [
  {
    id: 'nft_01',
    slug: 'aurora-genesis',
    name: 'Aurora Genesis',
    description: 'A primeira luz da coleção Aurora, capturada como um gradiente generativo.',
    collection: 'Arte digital',
    category: 'Arte digital',
    network: 'Ethereum',
    status: 'available',
    popularity: 98,
    createdAt: '2026-11-28T10:00:00.000Z',
    destaque: true,
    editions: [
      { label: 'Standard', priceEth: '1.19', availableQty: 12, maxPerOrder: 3 },
      { label: 'Rare', priceEth: '2.4', availableQty: 2, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_02',
    slug: 'neon-district-runner',
    name: 'Neon District Runner',
    description: 'Um mensageiro atravessando o horizonte neon do distrito sob chuva.',
    collection: 'Fotografia',
    category: 'Fotografia',
    network: 'Polygon',
    status: 'available',
    popularity: 91,
    createdAt: '2026-11-24T18:30:00.000Z',
    destaque: false,
    editions: [
      { label: 'Standard', priceEth: '0.42', availableQty: 24, maxPerOrder: 5 },
      { label: 'Rare', priceEth: '1.15', availableQty: 4, maxPerOrder: 2 },
    ],
  },
  {
    id: 'nft_03',
    slug: 'chromatic-signal',
    name: 'Chromatic Signal',
    description: 'Uma transmissão do limite do espectro, decodificada em cor e ritmo.',
    collection: 'Música',
    category: 'Música',
    network: 'Solana',
    status: 'available',
    popularity: 84,
    createdAt: '2026-11-20T09:15:00.000Z',
    destaque: false,
    editions: [
      { label: 'Standard', priceEth: '0.18', availableQty: 40, maxPerOrder: 5 },
      { label: 'Collector', priceEth: '0.72', availableQty: 6, maxPerOrder: 3 },
    ],
  },
  {
    id: 'nft_04',
    slug: 'sage-nomad',
    name: 'Sage Nomad #009',
    description: 'Um viajante digital esculpido em luz e textura volumétrica.',
    collection: 'Arte 3D',
    category: 'Arte 3D',
    network: 'Ethereum',
    status: 'available',
    popularity: 93,
    createdAt: '2026-11-16T21:45:00.000Z',
    destaque: true,
    editions: [
      { label: 'Standard', priceEth: '1.69', availableQty: 8, maxPerOrder: 2 },
      { label: 'Founder', priceEth: '4.8', availableQty: 1, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_05',
    slug: 'neon-vessel',
    name: 'Neon Vessel #552',
    description: 'Um artefato colecionável forjado em vidro, neon e memória digital.',
    collection: 'Colecionáveis',
    category: 'Colecionáveis',
    network: 'Polygon',
    status: 'available',
    popularity: 87,
    createdAt: '2026-11-12T08:00:00.000Z',
    destaque: false,
    editions: [
      { label: 'Standard', priceEth: '0.95', availableQty: 18, maxPerOrder: 4 },
      { label: 'Rare', priceEth: '2.2', availableQty: 3, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_06',
    slug: 'fractal-garden',
    name: 'Fractal Garden',
    description: 'Uma paisagem generativa que floresce a partir de padrões matemáticos.',
    collection: 'Generativa',
    category: 'Generativa',
    network: 'Ethereum',
    status: 'available',
    popularity: 79,
    createdAt: '2026-11-08T14:20:00.000Z',
    destaque: false,
    editions: [
      { label: 'Standard', priceEth: '0.33', availableQty: 30, maxPerOrder: 5 },
      { label: 'Artist Proof', priceEth: '1.1', availableQty: 2, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_07',
    slug: 'metabeast-cub',
    name: 'MetaBeast Cub',
    description: 'Um companheiro de jogo da primeira ninhada MetaBeasts, curioso e feroz.',
    collection: 'Jogos',
    category: 'Jogos',
    network: 'Polygon',
    status: 'available',
    popularity: 96,
    createdAt: '2026-11-04T19:05:00.000Z',
    destaque: true,
    editions: [
      { label: 'Standard', priceEth: '0.65', availableQty: 18, maxPerOrder: 4 },
      { label: 'Shiny', priceEth: '3.2', availableQty: 3, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_08',
    slug: 'kurio-pass',
    name: 'Kurio Pass',
    description: 'Uma assinatura digital que desbloqueia acesso antecipado e benefícios de membros.',
    collection: 'Assinaturas',
    category: 'Assinaturas',
    network: 'Ethereum',
    status: 'available',
    popularity: 74,
    createdAt: '2026-10-31T23:55:00.000Z',
    destaque: false,
    editions: [
      { label: 'Member', priceEth: '0.25', availableQty: 30, maxPerOrder: 5 },
      { label: 'Founder', priceEth: '0.99', availableQty: 5, maxPerOrder: 2 },
    ],
  },
  {
    id: 'nft_09',
    slug: 'access-key',
    name: 'Access Key #118',
    description: 'Uma chave utilitária para eventos, drops e experiências exclusivas.',
    collection: 'Utilidade',
    category: 'Utilidade',
    network: 'Solana',
    status: 'available',
    popularity: 71,
    createdAt: '2026-10-27T11:10:00.000Z',
    destaque: false,
    editions: [{ label: 'Standard', priceEth: '0.09', availableQty: 60, maxPerOrder: 5 }],
  },
  {
    id: 'nft_10',
    slug: 'aurora-veil',
    name: 'Aurora Veil',
    description: 'Uma cortina de partículas carregadas dobrando-se sobre o horizonte.',
    collection: 'Fotografia',
    category: 'Fotografia',
    network: 'Ethereum',
    status: 'available',
    popularity: 88,
    createdAt: '2026-10-23T16:40:00.000Z',
    destaque: false,
    editions: [
      { label: 'Standard', priceEth: '0.55', availableQty: 15, maxPerOrder: 3 },
      { label: 'Rare', priceEth: '1.75', availableQty: 2, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_11',
    slug: 'pulse-wave',
    name: 'Pulse Wave',
    description: 'Uma composição visual sonora criada para colecionadores de música digital.',
    collection: 'Música',
    category: 'Música',
    network: 'Polygon',
    status: 'available',
    popularity: 82,
    createdAt: '2026-10-19T07:25:00.000Z',
    destaque: false,
    editions: [
      { label: 'Standard', priceEth: '0.29', availableQty: 22, maxPerOrder: 4 },
      { label: 'Collector', priceEth: '1.4', availableQty: 3, maxPerOrder: 1 },
    ],
  },
  {
    id: 'nft_12',
    slug: 'voxel-relic',
    name: 'Voxel Relic',
    description: 'Uma relíquia 3D com acabamento artesanal e presença escultural.',
    collection: 'Arte 3D',
    category: 'Arte 3D',
    network: 'Solana',
    status: 'available',
    popularity: 76,
    createdAt: '2026-10-15T10:00:00.000Z',
    destaque: false,
    editions: [
      { label: 'Standard', priceEth: '2.05', availableQty: 6, maxPerOrder: 2 },
      { label: 'Rare', priceEth: '5.5', availableQty: 1, maxPerOrder: 1 },
    ],
  },
]

const userSeeds: Array<Pick<UserRecord, 'id' | 'name' | 'email' | 'createdAt' | 'avatarUrl'>> = [
  {
    id: 'usr_ava',
    name: 'Ava Chen',
    email: 'ava@example.com',
    createdAt: '2026-09-01T09:00:00.000Z',
  },
  {
    id: 'usr_leo',
    name: 'Leo Martins',
    email: 'leo@example.com',
    createdAt: '2026-09-12T15:30:00.000Z',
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
    const username = seed.email.split('@')[0]?.replace(/[^a-z0-9._-]/g, '') || seed.id
    profiles[seed.id] = {
      userId: seed.id,
      name: seed.name,
      username,
      email: seed.email,
      phone: seed.id === 'usr_ava' ? '+55 (11) 98421-3090' : '+55 (21) 99710-4422',
      ensName: username,
      walletNickname: 'Principal',
      ...(seed.avatarUrl ? { avatarUrl: seed.avatarUrl } : {}),
      bio: seed.id === 'usr_ava' ? 'Collecting light, code and quiet landscapes.' : 'Gaming collectibles and generative art.',
      updatedAt: seed.createdAt,
    }
  }

  wallets.wal_ava_primary = {
    id: 'wal_ava_primary',
    userId: 'usr_ava',
    label: 'Carteira principal',
    nickname: 'Principal',
    address: '0xA11CE00000000000000000000000000000000001',
    network: 'Ethereum',
    profileName: 'Ava Chen',
    walletType: 'self-custody',
    referralCode: 'AVA10',
    email: 'ava@example.com',
    ensName: 'ava',
    isPrimary: true,
  }
  wallets.wal_leo_primary = {
    id: 'wal_leo_primary',
    userId: 'usr_leo',
    label: 'Carteira principal',
    nickname: 'Principal',
    address: '0xB0B0000000000000000000000000000000000001',
    network: 'Ethereum',
    profileName: 'Leo Martins',
    walletType: 'self-custody',
    referralCode: 'LEO10',
    email: 'leo@example.com',
    ensName: 'leo',
    isPrimary: true,
  }
  wallets.wal_leo_secondary = {
    id: 'wal_leo_secondary',
    userId: 'usr_leo',
    label: 'Carteira secundária',
    nickname: 'Reserva',
    address: '0xB0B0000000000000000000000000000000000002',
    network: 'Polygon',
    profileName: 'Leo Martins',
    walletType: 'self-custody',
    referralCode: 'LEO10',
    email: 'leo@example.com',
    ensName: 'leo',
    isPrimary: false,
  }

  favorites['usr_ava:nft_01'] = { userId: 'usr_ava', nftId: 'nft_01', createdAt: '2026-11-29T10:00:00.000Z' }
  favorites['usr_ava:nft_03'] = { userId: 'usr_ava', nftId: 'nft_03', createdAt: '2026-11-29T10:05:00.000Z' }
  favorites['usr_leo:nft_02'] = { userId: 'usr_leo', nftId: 'nft_02', createdAt: '2026-11-25T12:00:00.000Z' }

  const nfts: Record<string, NftRecord> = {}
  const editions: Record<string, EditionRecord> = {}

  nftSeeds.forEach((seed, index) => {
    const imageUrl = `/images/nft-${String(index + 1).padStart(2, '0')}.png`
    const gallery = Array.from({ length: 4 }, (_, offset) => {
      const galleryIndex = (index + offset) % nftSeeds.length
      return `/images/nft-${String(galleryIndex + 1).padStart(2, '0')}.png`
    })
    nfts[seed.id] = {
      id: seed.id,
      slug: seed.slug,
      name: seed.name,
      description: seed.description,
      collection: seed.collection,
      category: seed.category,
      network: seed.network,
      imageUrl,
      gallery,
      status: seed.status,
      createdAt: seed.createdAt,
      popularity: seed.popularity,
      destaque: seed.destaque,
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

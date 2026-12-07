import { describe, expect, it } from 'vitest'
import type { Cart } from '@/shared/contracts/cart'
import type { NftDetail } from '@/shared/contracts/catalog'
import type { Quote } from '@/shared/contracts/quote'
import { buildCartLines, canIncreaseCartLine, getCartLineMaxQuantity } from './cart-lines'

const cart: Cart = {
  id: 'cart_1',
  scope: { guestId: 'g1' },
  items: [{ id: 'ci_1', nftId: 'nft_01', editionId: 'ed_1', quantity: 2 }],
  updatedAt: '2026-01-01T00:00:00.000Z',
}

const nftsById: Record<string, NftDetail> = {
  nft_01: {
    id: 'nft_01',
    slug: 'aurora-genesis',
    name: 'Aurora Genesis',
    imageUrl: '/images/nft-01.png',
    gallery: ['/images/nft-01.png'],
    collection: 'Arte digital',
    category: 'Arte digital',
    network: 'Ethereum',
    status: 'available',
    destaque: true,
    priceEth: '1.19',
    availableQty: 12,
    editions: [{ id: 'ed_1', nftId: 'nft_01', label: 'Standard', priceEth: '1.19', availableQty: 3, maxPerOrder: 5 }],
    createdAt: '2026-01-01T00:00:00.000Z',
  },
}

const quote: Quote = {
  cartId: 'cart_1',
  currency: 'ETH',
  subtotalEth: '2.38',
  discountEth: '0',
  networkFeeEth: '0.0025',
  totalEth: '2.3825',
  items: [{ nftId: 'nft_01', editionId: 'ed_1', quantity: 2, unitPriceEth: '1.19', lineTotalEth: '2.38' }],
  expiresAt: '2026-01-01T00:05:00.000Z',
  version: 1,
}

describe('cart-lines', () => {
  it('joins cart, quote and nft details', () => {
    const [line] = buildCartLines({ cart, quote, nftsById }); if (!line) throw new Error('missing line')
    expect(line.name).toBe('Aurora Genesis')
    expect(line.editionLabel).toBe('Standard')
    expect(line.unitPriceEth).toBe('1.19')
    expect(line.lineTotalEth).toBe('2.38')
    expect(line.tokenLabel).toBe('#0001')
  })

  it('limits quantity by stock and maxPerOrder', () => {
    const [line] = buildCartLines({ cart, quote, nftsById }); if (!line) throw new Error('missing line')
    expect(getCartLineMaxQuantity(line)).toBe(3)
    expect(canIncreaseCartLine(line)).toBe(true)
    expect(canIncreaseCartLine({ ...line, quantity: 3 })).toBe(false)
  })
})

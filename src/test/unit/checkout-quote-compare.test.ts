import { describe, expect, it } from 'vitest'
import type { Quote } from '@/shared/contracts/quote'
import { quoteChanges, quotesEquivalent } from '@/features/checkout/lib/quote-compare'

const baseQuote: Quote = {
  cartId: 'cart_01',
  currency: 'ETH',
  subtotalEth: '1.19',
  discountEth: '0',
  networkFeeEth: '0.0025',
  totalEth: '1.1925',
  items: [
    {
      nftId: 'nft_01',
      editionId: 'ed_01_standard',
      quantity: 1,
      unitPriceEth: '1.19',
      lineTotalEth: '1.19',
    },
  ],
  expiresAt: '2026-12-13T12:05:00.000Z',
  version: 3,
}

function withVersion(version: number): Quote {
  return { ...baseQuote, version }
}

describe('quote comparison', () => {
  it('treats a version-only bump as the same quote', () => {
    expect(quotesEquivalent(baseQuote, withVersion(4))).toBe(true)
    expect(quoteChanges(baseQuote, withVersion(4))).toEqual([])
  })

  it('detects a monetary change', () => {
    const next: Quote = { ...baseQuote, subtotalEth: '1.29', totalEth: '1.2925', version: 4 }
    expect(quotesEquivalent(baseQuote, next)).toBe(false)
    expect(quoteChanges(baseQuote, next)).toEqual([
      { label: 'Subtotal', from: '1.19', to: '1.29' },
      { label: 'Total', from: '1.1925', to: '1.2925' },
    ])
  })

  it('detects quantity changes even when monetary totals match', () => {
    const next: Quote = {
      ...baseQuote,
      version: 4,
      items: [{ ...baseQuote.items[0]!, quantity: 2, lineTotalEth: '1.19' }],
    }
    expect(quotesEquivalent(baseQuote, next)).toBe(false)
    expect(quoteChanges(baseQuote, next)).toContainEqual({
      label: 'Itens',
      from: 'Carrinho anterior',
      to: 'Carrinho atualizado',
    })
  })

  it('ignores item ordering', () => {
    const second = {
      nftId: 'nft_02',
      editionId: 'ed_02_standard',
      quantity: 1,
      unitPriceEth: '0.5',
      lineTotalEth: '0.5',
    }
    const forward: Quote = { ...baseQuote, items: [...baseQuote.items, second], version: 4 }
    const reversed: Quote = { ...baseQuote, items: [second, ...baseQuote.items], version: 5 }
    expect(quotesEquivalent(forward, reversed)).toBe(true)
  })

  it('accepts any quote when there is no previous quote to compare', () => {
    expect(quotesEquivalent(undefined, baseQuote)).toBe(true)
    expect(quoteChanges(null, baseQuote)).toEqual([])
  })
})

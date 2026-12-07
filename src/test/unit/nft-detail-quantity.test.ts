import { describe, expect, it } from 'vitest'
import { clampQuantity, getEditionLimits } from '@/features/nft-detail/lib/quantity'

describe('NFT detail edition limits', () => {
  it('cap quantity at the smaller of stock and per-order limit', () => {
    expect(getEditionLimits({ availableQty: 12, maxPerOrder: 3 })).toMatchObject({
      maxQuantity: 3,
      isSoldOut: false,
    })
    expect(getEditionLimits({ availableQty: 2, maxPerOrder: 5 })).toMatchObject({
      maxQuantity: 2,
      isSoldOut: false,
    })
  })

  it('marks a sold-out edition as unavailable', () => {
    expect(getEditionLimits({ availableQty: 0, maxPerOrder: 4 })).toMatchObject({
      maxQuantity: 0,
      isSoldOut: true,
    })
  })

  it('clamps quantity between one and the edition limit', () => {
    expect(clampQuantity(0, 3)).toBe(1)
    expect(clampQuantity(2, 3)).toBe(2)
    expect(clampQuantity(9, 3)).toBe(3)
  })

  it('returns zero when the edition cannot be bought', () => {
    expect(clampQuantity(2, 0)).toBe(0)
    expect(clampQuantity(Number.NaN, 0)).toBe(0)
  })

  it('normalizes fractional quantities to integers', () => {
    expect(clampQuantity(2.7, 5)).toBe(2)
  })
})

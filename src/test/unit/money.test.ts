import { describe, expect, it } from 'vitest'
import { centsToEth, ethToCents } from '@/shared/lib/money'

describe('price cents helpers', () => {
  it('converts ETH strings to integer cents', () => {
    expect(ethToCents('0.02')).toBe(2)
    expect(ethToCents('12.30')).toBe(1230)
    expect(ethToCents('1')).toBe(100)
    expect(ethToCents('0')).toBe(0)
  })

  it('rounds fractional cents to the nearest cent', () => {
    expect(ethToCents('0.029')).toBe(3)
    expect(ethToCents('0.024')).toBe(2)
  })

  it('converts integer cents back to ETH strings with two decimals', () => {
    expect(centsToEth(2)).toBe('0.02')
    expect(centsToEth(1230)).toBe('12.30')
    expect(centsToEth(0)).toBe('0.00')
  })

  it('rejects invalid cents', () => {
    expect(() => centsToEth(1.5)).toThrow()
    expect(() => centsToEth(-1)).toThrow()
    expect(() => centsToEth(Number.NaN)).toThrow()
  })
})

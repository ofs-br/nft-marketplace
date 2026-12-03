import Decimal from 'decimal.js-light'
import type { EthString } from '@/shared/contracts/common'

// Domain rule: ETH values travel as decimal strings. Never use JS number for money math.
export function addEth(a: EthString, b: EthString): EthString {
  return new Decimal(a).plus(b).toFixed()
}

export function subEth(a: EthString, b: EthString): EthString {
  return new Decimal(a).minus(b).toFixed()
}

export function mulEth(amount: EthString, quantity: number): EthString {
  if (!Number.isInteger(quantity) || quantity < 0) throw new Error('Quantity must be a non-negative integer')
  return new Decimal(amount).times(quantity).toFixed()
}

export function compareEth(a: EthString, b: EthString): number {
  const left = new Decimal(a)
  const right = new Decimal(b)
  if (left.eq(right)) return 0
  return left.gt(right) ? 1 : -1
}

export function isEthString(value: string): boolean {
  return /^(0|[1-9]\d*)(\.\d+)?$/.test(value)
}

export function formatEth(value: EthString): string {
  return new Decimal(value).toFixed()
}

// Slider steps are integer cents; ETH stays a decimal string everywhere else.
export function ethToCents(value: EthString): number {
  const cents = new Decimal(value).times(100).toInteger().toNumber()
  if (!Number.isSafeInteger(cents) || cents < 0) throw new Error('Invalid ETH value')
  return cents
}

export function centsToEth(cents: number): EthString {
  if (!Number.isSafeInteger(cents) || cents < 0) throw new Error('Invalid cents value')
  return new Decimal(cents).dividedBy(100).toFixed(2)
}

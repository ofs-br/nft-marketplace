import Decimal from 'decimal.js-light'

// Domain rule: ETH values travel as decimal strings. Never use JS number for money math.
export type EthString = string

export function addEth(a: EthString, b: EthString): EthString {
  return new Decimal(a).plus(b).toFixed()
}

export function subEth(a: EthString, b: EthString): EthString {
  return new Decimal(a).minus(b).toFixed()
}

export function mulEth(amount: EthString, quantity: number): EthString {
  return new Decimal(amount).times(quantity).toFixed()
}

export function formatEth(value: EthString): string {
  const decimal = new Decimal(value)
  return decimal.toFixed()
}

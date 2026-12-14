import type { CartLineViewModel } from '@/features/cart/lib/cart-lines'
import type { OrderItemSnapshot } from '@/shared/contracts/orders'
import type { Quote } from '@/shared/contracts/quote'

export interface CheckoutLine {
  id: string
  nftId: string
  name: string
  imageUrl: string
  tokenLabel: string
  quantity: number
  unitPriceEth?: string
  lineTotalEth?: string
}

export interface CheckoutTotals {
  subtotalEth?: string
  discountEth?: string
  networkFeeEth?: string
  totalEth?: string
}

export function linesFromCart(lines: CartLineViewModel[]): CheckoutLine[] {
  return lines.map((line) => ({
    id: line.id,
    nftId: line.nftId,
    name: line.name,
    imageUrl: line.imageUrl,
    tokenLabel: line.tokenLabel,
    quantity: line.quantity,
    unitPriceEth: line.unitPriceEth,
    lineTotalEth: line.lineTotalEth,
  }))
}

export function linesFromOrder(items: OrderItemSnapshot[]): CheckoutLine[] {
  return items.map((item, index) => ({
    id: `${item.nftId}:${item.editionId}:${index}`,
    nftId: item.nftId,
    name: item.name,
    imageUrl: item.imageUrl,
    tokenLabel: `#${item.nftId.replace(/^nft_/, '').padStart(4, '0')}`,
    quantity: item.quantity,
    unitPriceEth: item.unitPriceEth,
    lineTotalEth: item.lineTotalEth,
  }))
}

export function totalsFromQuote(quote?: Quote | null): CheckoutTotals {
  return {
    subtotalEth: quote?.subtotalEth,
    discountEth: quote?.discountEth,
    networkFeeEth: quote?.networkFeeEth,
    totalEth: quote?.totalEth,
  }
}

export function totalsFromOrder(order: {
  subtotalEth: string
  discountEth: string
  networkFeeEth: string
  totalEth: string
}): CheckoutTotals {
  return {
    subtotalEth: order.subtotalEth,
    discountEth: order.discountEth,
    networkFeeEth: order.networkFeeEth,
    totalEth: order.totalEth,
  }
}

export function formatDiscount(value?: string) {
  if (!value || value === '0') return '(-) 00.00'
  return `(-) ${value}`
}

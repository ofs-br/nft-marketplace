import type { Quote } from '@/shared/contracts/quote'

export interface QuoteChange {
  label: string
  from: string
  to: string
}

function monetaryChanges(previous: Quote, next: Quote): QuoteChange[] {
  const fields: Array<[keyof Pick<Quote, 'subtotalEth' | 'discountEth' | 'networkFeeEth' | 'totalEth'>, string]> = [
    ['subtotalEth', 'Subtotal'],
    ['discountEth', 'Desconto'],
    ['networkFeeEth', 'Taxa de rede'],
    ['totalEth', 'Total'],
  ]

  return fields
    .filter(([field]) => previous[field] !== next[field])
    .map(([field, label]) => ({ label, from: previous[field], to: next[field] }))
}

function itemSignature(quote: Quote) {
  return quote.items
    .map((item) => `${item.nftId}::${item.editionId}::${item.quantity}::${item.unitPriceEth}::${item.lineTotalEth}`)
    .sort()
    .join('|')
}

export function quotesEquivalent(previous: Quote | null | undefined, next: Quote) {
  if (!previous) return true
  if (monetaryChanges(previous, next).length > 0) return false
  return itemSignature(previous) === itemSignature(next)
}

/**
 * A new quote always increments `version`, so version-only changes are not a
 * price change. The dialog only lists monetary and item differences.
 */
export function quoteChanges(previous: Quote | null | undefined, next: Quote): QuoteChange[] {
  if (!previous) return []
  const changes = monetaryChanges(previous, next)
  if (itemSignature(previous) !== itemSignature(next)) {
    changes.push({ label: 'Itens', from: 'Carrinho anterior', to: 'Carrinho atualizado' })
  }
  return changes
}

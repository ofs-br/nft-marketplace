import type { Cart } from '@/shared/contracts/cart'
import type { NftDetail } from '@/shared/contracts/catalog'
import type { Quote, QuoteItem } from '@/shared/contracts/quote'

export interface CartLineViewModel {
  id: string
  nftId: string
  editionId: string
  name: string
  imageUrl: string
  editionLabel: string
  tokenLabel: string
  quantity: number
  unitPriceEth?: string
  lineTotalEth?: string
  availableQty?: number
  maxPerOrder?: number
}

export function tokenLabel(nftId: string) {
  const suffix = nftId.replace(/^nft_/, '').padStart(4, '0')
  return `#${suffix}`
}

function quoteItemKey(item: { nftId: string; editionId: string }) {
  return `${item.nftId}::${item.editionId}`
}

export function buildCartLines(params: {
  cart: Cart
  quote?: Quote | null
  nftsById: Record<string, NftDetail | undefined>
}): CartLineViewModel[] {
  const quoteByKey = new Map<string, QuoteItem>()
  for (const item of params.quote?.items ?? []) quoteByKey.set(quoteItemKey(item), item)

  return params.cart.items.map((item) => {
    const nft = params.nftsById[item.nftId]
    const edition = nft?.editions.find((candidate) => candidate.id === item.editionId)
    const quoteItem = quoteByKey.get(quoteItemKey(item))
    return {
      id: item.id,
      nftId: item.nftId,
      editionId: item.editionId,
      name: nft?.name ?? `NFT ${item.nftId}`,
      imageUrl: nft?.imageUrl ?? '',
      editionLabel: edition?.label ?? `Edição ${item.editionId.replace(/^ed_/, '')}`,
      tokenLabel: tokenLabel(item.nftId),
      quantity: item.quantity,
      unitPriceEth: quoteItem?.unitPriceEth ?? edition?.priceEth,
      lineTotalEth: quoteItem?.lineTotalEth,
      availableQty: edition?.availableQty,
      maxPerOrder: edition?.maxPerOrder,
    }
  })
}

export function getCartLineMaxQuantity(line: Pick<CartLineViewModel, 'quantity' | 'availableQty' | 'maxPerOrder'>) {
  const limits = [line.maxPerOrder, line.availableQty].filter((value): value is number => typeof value === 'number')
  if (limits.length === 0) return Math.max(1, line.quantity)
  return Math.max(1, Math.min(...limits))
}

export function canIncreaseCartLine(line: Pick<CartLineViewModel, 'quantity' | 'availableQty' | 'maxPerOrder'>) {
  return line.quantity < getCartLineMaxQuantity(line)
}

export function formatEth(value: string | undefined) {
  if (!value) return '—'
  return `${value} ETH`
}

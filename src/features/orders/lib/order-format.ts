import { truncateAddress } from '@/features/checkout/lib/checkout-values'

export function tokenLabelFromNftId(nftId: string) {
  const digits = nftId.replace(/^nft_/, '')
  return `#${digits.padStart(4, '0')}`
}

export function formatOrderDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export function formatTransactionId(orderId: string, txRef?: string) {
  return txRef ?? orderId
}

export function etherscanTxUrl(txRef: string) {
  return `https://etherscan.io/tx/${encodeURIComponent(txRef)}`
}

export function walletShort(address: string) {
  return truncateAddress(address)
}

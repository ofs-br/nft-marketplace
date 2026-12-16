import { describe, expect, it } from 'vitest'
import {
  etherscanTxUrl,
  formatOrderDate,
  formatTransactionId,
  tokenLabelFromNftId,
} from '@/features/orders/lib/order-format'

describe('order formatting', () => {
  it('formats a UTC timestamp as a pt-BR date deterministically', () => {
    expect(formatOrderDate('2026-12-16T12:00:00.000Z')).toBe('16 de dezembro de 2026')
  })

  it('derives the token label from the nft id', () => {
    expect(tokenLabelFromNftId('nft_01')).toBe('#0001')
    expect(tokenLabelFromNftId('nft_123')).toBe('#0123')
  })

  it('uses the transaction reference when present', () => {
    expect(formatTransactionId('ord_1')).toBe('ord_1')
    expect(formatTransactionId('ord_1', 'tx_1')).toBe('tx_1')
  })

  it('encodes the transaction reference in the Etherscan link', () => {
    expect(etherscanTxUrl('tx ord/1')).toBe('https://etherscan.io/tx/tx%20ord%2F1')
  })
})

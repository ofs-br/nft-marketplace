import { describe, expect, it } from 'vitest'
import { canTransitionOrderStatus, isTerminalOrderStatus } from '@/features/orders/lib/order-status'

describe('order status guards', () => {
  it('treats confirmed and refused as terminal', () => {
    expect(isTerminalOrderStatus('confirmed')).toBe(true)
    expect(isTerminalOrderStatus('refused')).toBe(true)
    expect(isTerminalOrderStatus('pending')).toBe(false)
  })

  it('never regresses a terminal status', () => {
    expect(canTransitionOrderStatus('confirmed', 'pending')).toBe(false)
    expect(canTransitionOrderStatus('refused', 'pending')).toBe(false)
    expect(canTransitionOrderStatus('confirmed', 'confirmed')).toBe(true)
  })

  it('allows a pending order to progress', () => {
    expect(canTransitionOrderStatus('pending', 'confirmed')).toBe(true)
    expect(canTransitionOrderStatus(undefined, 'pending')).toBe(true)
  })
})

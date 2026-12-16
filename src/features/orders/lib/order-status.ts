import type { OrderStatus } from '@/shared/contracts/events'

const TERMINAL_ORDER_STATUSES: OrderStatus[] = ['confirmed', 'refused']

export function isTerminalOrderStatus(status: OrderStatus) {
  return TERMINAL_ORDER_STATUSES.includes(status)
}

export function canTransitionOrderStatus(current: OrderStatus | undefined, next: OrderStatus) {
  if (!current) return true
  if (current === next) return true
  if (isTerminalOrderStatus(current)) return false
  return true
}

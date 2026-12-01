export const scenarios = [
  'happy-path',
  'empty',
  'slow-out-of-order',
  'network-flaky',
  'session-expired',
  'signup-conflict',
  'coupon-invalid',
  'price-changed',
  'order-timeout-recovery',
  'payment-confirmed',
  'payment-refused',
] as const

export type ScenarioId = (typeof scenarios)[number]

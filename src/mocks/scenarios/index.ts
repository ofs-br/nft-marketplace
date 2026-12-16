import { env } from '@/shared/config/env'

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
  'payment-pending',
] as const

export type ScenarioId = (typeof scenarios)[number]

export type OrderOutcome = 'confirmed' | 'refused' | 'pending'

export interface ScenarioConfig {
  id: ScenarioId
  description: string
  seed: number
  /** Base latency applied to every REST request (ms). */
  latencyMs: number
  /** Deterministic extra latency derived from the request URL (ms). */
  jitterMs: number
  /** Return catalog results out of order under concurrent requests. */
  outOfOrder: boolean
  /** Force the catalog list to be empty (empty state scenario). */
  emptyCatalog: boolean
  /** Session lifetime in ms. Default is 30 minutes. */
  sessionTtlMs: number
  /** Deterministic error injection: every Nth request to a matching path fails. */
  errorInjection?: { everyNth: number; status: number }
  /** Deterministically drops matching requests to simulate an unavailable connection. */
  connectionFailureInjection?: { everyNth: number; method: 'GET' | 'POST'; path: string }
  /** Terminal outcome scheduled after order creation. */
  orderOutcome: OrderOutcome
  /** Fail the first POST /orders response after persisting the pending order. */
  simulateOrderTimeout: boolean
  /** Reject any coupon supplied to the quote endpoint. */
  rejectCoupons: boolean
}

const DEFAULT_SESSION_TTL_MS = 30 * 60 * 1000

const base: Omit<ScenarioConfig, 'id' | 'description' | 'seed'> = {
  latencyMs: 0,
  jitterMs: 0,
  outOfOrder: false,
  emptyCatalog: false,
  sessionTtlMs: DEFAULT_SESSION_TTL_MS,
  orderOutcome: 'confirmed',
  simulateOrderTimeout: false,
  rejectCoupons: false,
}

export const scenarioConfigs: Record<ScenarioId, ScenarioConfig> = {
  'happy-path': {
    ...base,
    id: 'happy-path',
    description: 'Default deterministic success flow with confirmed payments.',
    seed: 1,
  },
  empty: {
    ...base,
    id: 'empty',
    description: 'Catalog always returns no results to exercise empty states.',
    seed: 2,
    emptyCatalog: true,
  },
  'slow-out-of-order': {
    ...base,
    id: 'slow-out-of-order',
    description: 'Deterministic per-request latency; concurrent catalog requests can resolve out of order.',
    seed: 3,
    latencyMs: 150,
    jitterMs: 900,
    outOfOrder: true,
  },
  'network-flaky': {
    ...base,
    id: 'network-flaky',
    description: 'Every third GET /nfts request fails with 503 to exercise retry/error states.',
    seed: 4,
    errorInjection: { everyNth: 3, status: 503 },
    connectionFailureInjection: { everyNth: 2, method: 'GET', path: '/api/cart' },
  },
  'session-expired': {
    ...base,
    id: 'session-expired',
    description: 'Sessions expire quickly; use POST /__mock/session/expire for immediate expiration.',
    seed: 5,
    sessionTtlMs: 15_000,
  },
  'signup-conflict': {
    ...base,
    id: 'signup-conflict',
    description: 'Seed already contains ava@example.com; duplicate signup returns 409.',
    seed: 6,
  },
  'coupon-invalid': {
    ...base,
    id: 'coupon-invalid',
    description: 'Coupons are rejected with a validation error on the quote endpoint.',
    seed: 7,
    rejectCoupons: true,
  },
  'price-changed': {
    ...base,
    id: 'price-changed',
    description: 'Use POST /api/__mock/events/nft-updated to change price/availability and emit nft.updated.',
    seed: 8,
  },
  'order-timeout-recovery': {
    ...base,
    id: 'order-timeout-recovery',
    description: 'First POST /orders fails after persisting the pending order; retrying with the same key recovers it.',
    seed: 9,
    simulateOrderTimeout: true,
  },
  'payment-confirmed': {
    ...base,
    id: 'payment-confirmed',
    description: 'Orders are confirmed via order.updated after a short deterministic delay.',
    seed: 10,
    orderOutcome: 'confirmed',
  },
  'payment-refused': {
    ...base,
    id: 'payment-refused',
    description: 'Orders are refused via order.updated after a short deterministic delay.',
    seed: 11,
    orderOutcome: 'refused',
  },
  'payment-pending': {
    ...base,
    id: 'payment-pending',
    description: 'Orders stay pending; use POST /api/__mock/events/order-updated to progress them.',
    seed: 12,
    orderOutcome: 'pending',
  },
}

export function isScenarioId(value: unknown): value is ScenarioId {
  return typeof value === 'string' && (scenarios as readonly string[]).includes(value)
}

export function getScenarioConfig(id: ScenarioId): ScenarioConfig {
  return scenarioConfigs[id]
}

export const DEFAULT_SCENARIO: ScenarioId = 'happy-path'

const SCENARIO_STORAGE_KEY = 'nft-marketplace:mock-scenario'

export function resolveScenarioId(): ScenarioId {
  if (typeof window !== 'undefined') {
    const fromQuery = new URLSearchParams(window.location.search).get('scenario')
    if (isScenarioId(fromQuery)) return fromQuery
  }

  try {
    const stored = localStorage.getItem(SCENARIO_STORAGE_KEY)
    if (isScenarioId(stored)) return stored
  } catch {
    // Storage unavailable (SSR/Node/test); fall through to env/default.
  }

  if (isScenarioId(env.mockScenario)) return env.mockScenario

  return DEFAULT_SCENARIO
}

export function persistScenarioId(id: ScenarioId) {
  try {
    localStorage.setItem(SCENARIO_STORAGE_KEY, id)
  } catch {
    // Storage unavailable; scenario still applies for the current runtime.
  }
}

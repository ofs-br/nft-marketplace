import { createEmptyDb, MOCK_SCHEMA_VERSION } from '@/mocks/fixtures'
import { DEFAULT_SCENARIO, persistScenarioId, resolveScenarioId, type ScenarioId } from '@/mocks/scenarios'
import { clearAllTimers } from './runtime'
import { getMockStorage } from './persistence'
import type { MockDb } from './types'

const STORAGE_PREFIX = 'nft-marketplace:mock-db'

let activeScenario: ScenarioId = DEFAULT_SCENARIO
let initialized = false
let requestCounters = new Map<string, number>()

export let db: MockDb = createEmptyDb(DEFAULT_SCENARIO)

function storageKey(scenario: ScenarioId) {
  return `${STORAGE_PREFIX}:${scenario}:${MOCK_SCHEMA_VERSION}`
}

function isMockDb(value: unknown): value is MockDb {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<MockDb>
  return (
    candidate.schemaVersion === MOCK_SCHEMA_VERSION &&
    typeof candidate.scenario === 'string' &&
    typeof candidate.users === 'object' &&
    typeof candidate.nfts === 'object' &&
    typeof candidate.editions === 'object' &&
    typeof candidate.carts === 'object' &&
    typeof candidate.orders === 'object'
  )
}

function readStored(scenario: ScenarioId): MockDb | null {
  try {
    const raw = getMockStorage().getItem(storageKey(scenario))
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isMockDb(parsed) && parsed.scenario === scenario ? parsed : null
  } catch {
    return null
  }
}

export function persistDb() {
  try {
    getMockStorage().setItem(storageKey(db.scenario), JSON.stringify(db))
  } catch {
    // Persistence is best-effort; the in-memory DB stays authoritative.
  }
}

/** Lazily loads persisted state for the active scenario, or seeds a fresh DB. */
export function getDb(): MockDb {
  if (!initialized) {
    activeScenario = resolveScenarioId()
    const stored = readStored(activeScenario)
    db = stored ?? createEmptyDb(activeScenario)
    initialized = true
    if (!stored) persistDb()
  }
  return db
}

export function commit() {
  persistDb()
  return db
}

export function resetMockState(scenario: ScenarioId = activeScenario): MockDb {
  clearAllTimers()
  requestCounters = new Map()
  activeScenario = scenario
  persistScenarioId(scenario)
  initialized = true
  db = createEmptyDb(scenario)
  persistDb()
  return db
}

export function switchScenario(scenario: ScenarioId): MockDb {
  persistScenarioId(scenario)
  return resetMockState(scenario)
}

export function getActiveScenario(): ScenarioId {
  getDb()
  return activeScenario
}

export function nextCounter(name: string): number {
  const current = getDb().counters[name] ?? 0
  const next = current + 1
  getDb().counters[name] = next
  return next
}

export function nowIso(): string {
  return new Date().toISOString()
}

export function addIso(ms: number, from = Date.now()): string {
  return new Date(from + ms).toISOString()
}

export function nextRequestCount(key: string): number {
  const next = (requestCounters.get(key) ?? 0) + 1
  requestCounters.set(key, next)
  return next
}

export function resetRequestCounters() {
  requestCounters = new Map()
}

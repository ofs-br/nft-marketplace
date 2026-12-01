import { delay, HttpResponse } from 'msw'
import { env } from '@/shared/config/env'
import { getDb, getActiveScenario, nextRequestCount } from '@/mocks/db/store'
import { getScenarioConfig } from '@/mocks/scenarios'
import { jsonError } from './responses'

function hashString(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function deterministicJitter(url: string, maxMs: number, seed: number): number {
  return hashString(`${seed}:${url}`) % (maxMs + 1)
}

/**
 * Applies the active scenario to REST requests: deterministic delay, optional
 * out-of-order latency, and deterministic transient error injection. Returns a
 * response when the request should fail before reaching the handler.
 */
export async function applyScenarioNetwork(request: Request): Promise<Response | null> {
  const url = new URL(request.url)
  if (url.pathname.startsWith('/__mock')) return null

  // Ensure scenario state exists before reading config/counters.
  getDb()
  const scenario = getScenarioConfig(getActiveScenario())

  const connectionFailure = scenario.connectionFailureInjection
  if (connectionFailure && request.method === connectionFailure.method && url.pathname === connectionFailure.path) {
    const count = nextRequestCount(`${request.method} ${url.pathname}`)
    if (count % connectionFailure.everyNth === 0) return HttpResponse.error()
  }

  if (scenario.errorInjection && request.method === 'GET' && url.pathname.endsWith('/nfts')) {
    const count = nextRequestCount(`GET ${url.pathname}`)
    if (count % scenario.errorInjection.everyNth === 0) {
      return jsonError(scenario.errorInjection.status, 'TRANSIENT_ERROR', 'Simulated transient network failure')
    }
  }

  const configuredLatency = env.mockLatencyMs ?? 0
  let totalMs = scenario.latencyMs + configuredLatency
  if (scenario.jitterMs > 0) totalMs += deterministicJitter(request.url, scenario.jitterMs, scenario.seed)
  if (totalMs > 0) await delay(totalMs)

  return null
}

const IDEMPOTENCY_PREFIX = 'nft-marketplace:idempotency'

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`
  const obj = value as Record<string, unknown>
  const keys = Object.keys(obj).sort()
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`
}

function randomId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `idem_${Math.random().toString(36).slice(2, 14)}`
}

function canUseSessionStorage() {
  return typeof sessionStorage !== 'undefined'
}

export function buildOrderIdempotencyFingerprint(input: unknown) {
  return stableStringify(input)
}

export function getOrCreateIdempotencyKey(scope: string, fingerprint: string) {
  const key = `${IDEMPOTENCY_PREFIX}:${scope}`
  if (!canUseSessionStorage()) return randomId()
  const raw = sessionStorage.getItem(key)
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { fingerprint: string; idempotencyKey: string }
      if (parsed.fingerprint === fingerprint && parsed.idempotencyKey) return parsed.idempotencyKey
    } catch {
      // ignore corrupted storage
    }
  }

  const idempotencyKey = randomId()
  try {
    sessionStorage.setItem(key, JSON.stringify({ fingerprint, idempotencyKey }))
  } catch {
    // fall back to in-memory/one-shot key
  }
  return idempotencyKey
}

export function clearIdempotencyKey(scope: string) {
  if (!canUseSessionStorage()) return
  try {
    sessionStorage.removeItem(`${IDEMPOTENCY_PREFIX}:${scope}`)
  } catch {
    // Ignore storage errors.
  }
}

const IDEMPOTENCY_PREFIX = 'nft-marketplace:idempotency'

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`
  const obj = value as Record<string, unknown>
  const keys = Object.keys(obj).sort()
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`
}

export function buildOrderIdempotencyFingerprint(input: unknown) {
  return stableStringify(input)
}

export function getOrCreateIdempotencyKey(scope: string, fingerprint: string) {
  const key = `${IDEMPOTENCY_PREFIX}:${scope}`
  const raw = sessionStorage.getItem(key)
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { fingerprint: string; idempotencyKey: string }
      if (parsed.fingerprint === fingerprint && parsed.idempotencyKey) return parsed.idempotencyKey
    } catch {
      // ignore corrupted storage
    }
  }

  const idempotencyKey =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `idem_${Math.random().toString(36).slice(2, 14)}`
  sessionStorage.setItem(key, JSON.stringify({ fingerprint, idempotencyKey }))
  return idempotencyKey
}

export function clearIdempotencyKey(scope: string) {
  sessionStorage.removeItem(`${IDEMPOTENCY_PREFIX}:${scope}`)
}

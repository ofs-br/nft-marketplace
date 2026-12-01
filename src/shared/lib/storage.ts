const GUEST_ID_KEY = 'nft-marketplace:guest-id'
const AUTH_TOKEN_KEY = 'nft-marketplace:auth-token'

function randomId(prefix: string) {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}_${crypto.randomUUID()}`
  return `${prefix}_${Math.random().toString(36).slice(2, 12)}`
}

let fallbackGuestId: string | null = null

export function getOrCreateGuestId() {
  try {
    const existing = localStorage.getItem(GUEST_ID_KEY)
    if (existing) return existing
    const id = randomId('guest')
    localStorage.setItem(GUEST_ID_KEY, id)
    return id
  } catch {
    if (!fallbackGuestId) fallbackGuestId = randomId('guest')
    return fallbackGuestId
  }
}

export function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAuthToken(token: string) {
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, token)
  } catch {
    // Session still works in-memory for the current page lifecycle.
  }
}

export function clearAuthToken() {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY)
  } catch {
    // Ignore storage errors.
  }
}

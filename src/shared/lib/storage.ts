const GUEST_ID_KEY = 'nft-marketplace:guest-id'
const AUTH_TOKEN_KEY = 'nft-marketplace:auth-token'

function randomId(prefix: string) {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `${prefix}_${crypto.randomUUID()}`
  return `${prefix}_${Math.random().toString(36).slice(2, 12)}`
}

export function getOrCreateGuestId() {
  const existing = localStorage.getItem(GUEST_ID_KEY)
  if (existing) return existing
  const id = randomId('guest')
  localStorage.setItem(GUEST_ID_KEY, id)
  return id
}

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

export function setAuthToken(token: string) {
  localStorage.setItem(AUTH_TOKEN_KEY, token)
}

export function clearAuthToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY)
}

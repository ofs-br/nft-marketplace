const CHECKOUT_ORDER_PREFIX = 'nft-marketplace:checkout-order'

function storageKey(userId: string) {
  return `${CHECKOUT_ORDER_PREFIX}:${userId}`
}

function canUseSessionStorage() {
  return typeof sessionStorage !== 'undefined'
}

export function readCheckoutOrderId(userId: string) {
  if (!canUseSessionStorage()) return undefined
  try {
    const raw = sessionStorage.getItem(storageKey(userId))
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as { orderId?: unknown }
    return typeof parsed.orderId === 'string' && parsed.orderId ? parsed.orderId : undefined
  } catch {
    return undefined
  }
}

export function saveCheckoutOrderId(userId: string, orderId: string) {
  if (!canUseSessionStorage()) return
  try {
    sessionStorage.setItem(storageKey(userId), JSON.stringify({ orderId }))
  } catch {
    // The pending order is still tracked in memory for this page lifecycle.
  }
}

export function clearCheckoutOrderId(userId: string) {
  if (!canUseSessionStorage()) return
  try {
    sessionStorage.removeItem(storageKey(userId))
  } catch {
    // Ignore storage errors.
  }
}

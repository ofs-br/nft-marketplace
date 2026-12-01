import type { AddCartItemRequest, Cart, UpdateCartItemRequest } from '@/shared/contracts/cart'
import { commit, getDb, nowIso } from '@/mocks/db/store'
import type { CartItemRecord, CartRecord, EditionRecord, NftRecord } from '@/mocks/db/types'
import { conflict, notFound, validationError } from '@/mocks/lib/errors'
import { getGuestId } from '@/mocks/lib/request'
import { resolveSession } from './auth'
import { findNft, requireEdition } from './catalog'

export interface CartScope {
  userId?: string
  guestId?: string
}

const ANONYMOUS_GUEST_ID = 'guest_anonymous'

export function resolveCartScope(request: Request): CartScope {
  const session = resolveSession(request)
  if (session) return { userId: session.user.id }
  return { guestId: getGuestId(request) ?? ANONYMOUS_GUEST_ID }
}

function scopeMatches(cart: CartRecord, scope: CartScope) {
  if (scope.userId) return cart.userId === scope.userId
  return cart.guestId === scope.guestId
}

export function findCart(scope: CartScope): CartRecord | undefined {
  return Object.values(getDb().carts).find((cart) => scopeMatches(cart, scope))
}

export function getOrCreateCart(scope: CartScope): CartRecord {
  const existing = findCart(scope)
  if (existing) return existing

  const db = getDb()
  const cart: CartRecord = {
    id: scope.userId ? `cart_user_${scope.userId}` : `cart_guest_${scope.guestId}`,
    userId: scope.userId,
    guestId: scope.guestId,
    items: [],
    updatedAt: nowIso(),
  }
  db.carts[cart.id] = cart
  return cart
}

export function toCart(cart: CartRecord): Cart {
  return {
    id: cart.id,
    scope: { ...(cart.userId ? { userId: cart.userId } : {}), ...(cart.guestId ? { guestId: cart.guestId } : {}) },
    items: cart.items.map((item) => ({
      id: item.id,
      nftId: item.nftId,
      editionId: item.editionId,
      quantity: item.quantity,
    })),
    ...(cart.couponCode ? { couponCode: cart.couponCode } : {}),
    updatedAt: cart.updatedAt,
  }
}

export function getCartResponse(request: Request): Cart {
  const cart = getOrCreateCart(resolveCartScope(request))
  commit()
  return toCart(cart)
}

function availabilityError(edition: EditionRecord, requested: number) {
  if (edition.availableQty <= 0) {
    return conflict('This edition is sold out', [
      { field: 'quantity', code: 'SOLD_OUT', message: 'No editions are currently available' },
    ])
  }
  if (requested > edition.maxPerOrder) {
    return conflict(`Maximum ${edition.maxPerOrder} per order for this edition`, [
      { field: 'quantity', code: 'MAX_PER_ORDER', message: `Limit is ${edition.maxPerOrder} per order` },
    ])
  }
  if (requested > edition.availableQty) {
    return conflict(`Only ${edition.availableQty} available`, [
      { field: 'quantity', code: 'INSUFFICIENT_STOCK', message: `Only ${edition.availableQty} available` },
    ])
  }
  return null
}

function assertPurchasable(nft: NftRecord, edition: EditionRecord, quantity: number) {
  if (nft.status !== 'available') throw conflict('This NFT is not available for purchase')
  const error = availabilityError(edition, quantity)
  if (error) throw error
}

export function addItem(request: Request, input: AddCartItemRequest): Cart {
  const cart = getOrCreateCart(resolveCartScope(request))
  const nft = findNft(input.nftId)
  if (!nft) throw notFound(`NFT ${input.nftId} was not found`)
  const edition = requireEdition(input.editionId)
  if (edition.nftId !== nft.id) throw validationError('Edition does not belong to the given NFT')

  const existing = cart.items.find((item) => item.editionId === edition.id)
  const nextQuantity = (existing?.quantity ?? 0) + input.quantity
  assertPurchasable(nft, edition, nextQuantity)

  if (existing) {
    existing.quantity = nextQuantity
  } else {
    const item: CartItemRecord = {
      id: `ci_${cart.id}_${edition.id}`,
      nftId: nft.id,
      editionId: edition.id,
      quantity: input.quantity,
    }
    cart.items.push(item)
  }

  cart.updatedAt = nowIso()
  commit()
  return toCart(cart)
}

export function updateItem(request: Request, itemId: string, input: UpdateCartItemRequest): Cart {
  const cart = getOrCreateCart(resolveCartScope(request))
  const item = cart.items.find((candidate) => candidate.id === itemId)
  if (!item) throw notFound('Cart item was not found')

  const nft = findNft(item.nftId)
  if (!nft) throw notFound('NFT was not found')
  const edition = requireEdition(item.editionId)
  assertPurchasable(nft, edition, input.quantity)

  item.quantity = input.quantity
  cart.updatedAt = nowIso()
  commit()
  return toCart(cart)
}

export function removeItem(request: Request, itemId: string): Cart {
  const cart = getOrCreateCart(resolveCartScope(request))
  const index = cart.items.findIndex((candidate) => candidate.id === itemId)
  if (index === -1) throw notFound('Cart item was not found')

  cart.items.splice(index, 1)
  cart.updatedAt = nowIso()
  commit()
  return toCart(cart)
}

/** Merges a guest cart into the authenticated cart on login/signup. */
export function mergeGuestCart(guestId: string, userId: string): CartRecord {
  const guestCart = findCart({ guestId })
  const userCart = getOrCreateCart({ userId })
  if (!guestCart || guestCart.id === userCart.id) return userCart

  for (const guestItem of guestCart.items) {
    const nft = getDb().nfts[guestItem.nftId]
    const edition = getDb().editions[guestItem.editionId]
    if (!nft || !edition || nft.status !== 'available') continue

    const existing = userCart.items.find((item) => item.editionId === guestItem.editionId)
    const capped = Math.min(
      (existing?.quantity ?? 0) + guestItem.quantity,
      edition.maxPerOrder,
      edition.availableQty,
    )
    if (capped <= 0) continue

    if (existing) {
      existing.quantity = capped
    } else {
      userCart.items.push({
        id: `ci_${userCart.id}_${edition.id}`,
        nftId: guestItem.nftId,
        editionId: guestItem.editionId,
        quantity: capped,
      })
    }
  }

  userCart.updatedAt = nowIso()
  delete getDb().carts[guestCart.id]
  commit()
  return userCart
}

export function cartFingerprint(cart: CartRecord, editions: Record<string, EditionRecord>): string {
  return JSON.stringify(
    cart.items
      .map((item) => ({
        nftId: item.nftId,
        editionId: item.editionId,
        quantity: item.quantity,
        priceEth: editions[item.editionId]?.priceEth ?? null,
      }))
      .sort((left, right) => left.editionId.localeCompare(right.editionId)),
  )
}

export function clearCart(cart: CartRecord): void {
  cart.items = []
  cart.couponCode = undefined
  cart.updatedAt = nowIso()
}

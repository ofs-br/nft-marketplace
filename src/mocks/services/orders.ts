import type { CreateOrderRequest, Order } from '@/shared/contracts/orders'
import type { OrderStatus } from '@/shared/contracts/events'
import { buildOrderIdempotencyFingerprint } from '@/shared/lib/idempotency'
import { commit, getActiveScenario, getDb, nextCounter, nowIso } from '@/mocks/db/store'
import { scheduleOnce } from '@/mocks/db/runtime'
import type { OrderRecord } from '@/mocks/db/types'
import { conflict, forbidden, notFound, validationError } from '@/mocks/lib/errors'
import { getScenarioConfig } from '@/mocks/scenarios'
import { cartFingerprint, findCart } from './cart'
import { requireSession } from './auth'
import { publishOrderUpdated } from '@/mocks/socket/events'

const ORDER_PROGRESSION_DELAY_MS = 1200
const TERMINAL_STATUSES: OrderStatus[] = ['confirmed', 'refused']

export function toOrder(record: OrderRecord): Order {
  return {
    id: record.id,
    userId: record.userId,
    status: record.status,
    items: record.items.map((item) => ({ ...item })),
    subtotalEth: record.subtotalEth,
    discountEth: record.discountEth,
    networkFeeEth: record.networkFeeEth,
    totalEth: record.totalEth,
    wallet: { ...record.wallet },
    ...(record.txRef ? { txRef: record.txRef } : {}),
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    idempotencyKey: record.idempotencyKey,
  }
}

export function scheduleOrderProgression(orderId: string) {
  const config = getScenarioConfig(getActiveScenario())
  if (config.orderOutcome === 'pending') return

  scheduleOnce(
    `order:${orderId}`,
    () => {
      const current = getDb().orders[orderId]
      if (!current || current.status !== 'pending') return
      const txRef = config.orderOutcome === 'confirmed' ? `tx_${current.id}_${nextCounter('tx')}` : undefined
      applyOrderUpdate(orderId, config.orderOutcome, txRef)
    },
    ORDER_PROGRESSION_DELAY_MS,
  )
}

export interface CreateOrderResult {
  order: Order
  /** True when the mock should drop the response after persisting the order. */
  simulateTimeout: boolean
}

export function createOrder(
  request: Request,
  input: CreateOrderRequest,
  idempotencyKey: string | undefined,
): CreateOrderResult {
  const { user } = requireSession(request)
  if (!idempotencyKey) {
    throw validationError('Idempotency-Key header is required', [
      { field: 'Idempotency-Key', code: 'REQUIRED', message: 'Provide an Idempotency-Key header' },
    ])
  }

  const db = getDb()
  const fingerprint = buildOrderIdempotencyFingerprint({
    quoteVersion: input.quoteVersion,
    cartId: input.cartId,
    couponCode: input.couponCode ?? null,
    wallet: input.wallet,
  })
  const recordKey = `${user.id}:${idempotencyKey}`
  const existingRecord = db.idempotency[recordKey]

  if (existingRecord) {
    if (existingRecord.fingerprint !== fingerprint) {
      throw conflict('Idempotency key was reused with a different payload', [
        { code: 'IDEMPOTENCY_CONFLICT', message: 'This idempotency key belongs to a different checkout payload' },
      ])
    }
    const order = db.orders[existingRecord.orderId]
    if (!order) throw notFound('Order associated with this key was not found')
    existingRecord.timesServed += 1
    commit()
    scheduleOrderProgression(order.id)
    return { order: toOrder(order), simulateTimeout: false }
  }

  const cart = findCart({ userId: user.id })
  if (!cart || cart.id !== input.cartId) throw notFound('Cart was not found for the current user')
  if (cart.items.length === 0) throw validationError('Cart is empty')

  const quote = db.quotes[cart.id]
  if (!quote) {
    throw conflict('No quote exists for this cart', [
      { code: 'QUOTE_REQUIRED', message: 'Request a new quote before placing the order' },
    ])
  }
  if (quote.version !== input.quoteVersion) {
    throw conflict('Quote is out of date', [{ code: 'QUOTE_STALE', message: 'Review the updated quote before confirming' }])
  }
  if (Date.parse(quote.expiresAt) <= Date.now()) {
    throw conflict('Quote has expired', [{ code: 'QUOTE_EXPIRED', message: 'Request a new quote before confirming' }])
  }
  if (quote.cartFingerprint !== cartFingerprint(cart, db.editions)) {
    throw conflict('Prices or availability changed', [
      { code: 'QUOTE_STALE', message: 'Your cart changed since the quote was issued' },
    ])
  }

  const items = quote.items.map((item) => {
    const nft = db.nfts[item.nftId]
    const edition = db.editions[item.editionId]
    if (!nft || nft.status !== 'available' || !edition || edition.availableQty < item.quantity) {
      throw conflict('Availability changed since the quote was issued', [
        { code: 'QUOTE_STALE', message: 'Review the updated availability before confirming' },
      ])
    }
    return {
      nftId: item.nftId,
      editionId: item.editionId,
      name: nft.name,
      imageUrl: nft.imageUrl,
      quantity: item.quantity,
      unitPriceEth: item.unitPriceEth,
      lineTotalEth: item.lineTotalEth,
    }
  })

  const timestamp = nowIso()
  const order: OrderRecord = {
    id: `ord_${nextCounter('order')}`,
    userId: user.id,
    status: 'pending',
    items,
    subtotalEth: quote.subtotalEth,
    discountEth: quote.discountEth,
    networkFeeEth: quote.networkFeeEth,
    totalEth: quote.totalEth,
    wallet: { ...input.wallet },
    createdAt: timestamp,
    updatedAt: timestamp,
    idempotencyKey,
    payloadFingerprint: fingerprint,
    quoteVersion: quote.version,
  }

  db.orders[order.id] = order
  db.idempotency[recordKey] = {
    key: idempotencyKey,
    userId: user.id,
    fingerprint,
    orderId: order.id,
    timesServed: 1,
  }

  for (const item of quote.items) {
    const edition = db.editions[item.editionId]
    if (edition) edition.availableQty -= item.quantity
  }
  delete db.quotes[cart.id]
  commit()

  scheduleOrderProgression(order.id)
  const config = getScenarioConfig(getActiveScenario())
  return { order: toOrder(order), simulateTimeout: config.simulateOrderTimeout }
}

export function getOrder(request: Request, orderId: string): Order {
  const { user } = requireSession(request)
  const order = getDb().orders[orderId]
  if (!order) throw notFound(`Order ${orderId} was not found`)
  if (order.userId !== user.id) throw forbidden()
  if (order.status === 'pending') scheduleOrderProgression(order.id)
  return toOrder(order)
}

/** Dev/scenario control: apply an order status update without regressing terminal states. */
export function applyOrderUpdate(orderId: string, status: OrderStatus, txRef?: string): OrderRecord {
  const order = getDb().orders[orderId]
  if (!order) throw notFound(`Order ${orderId} was not found`)

  if (TERMINAL_STATUSES.includes(order.status)) return order

  if (status === 'confirmed') {
    removePurchasedCartQuantities(order)
  } else if (status === 'refused') {
    for (const item of order.items) {
      const edition = getDb().editions[item.editionId]
      if (edition) edition.availableQty += item.quantity
    }
  }

  order.status = status
  order.updatedAt = nowIso()
  if (txRef !== undefined) order.txRef = txRef
  else if (status === 'confirmed' && !order.txRef) order.txRef = `tx_${order.id}`
  commit()
  publishOrderUpdated(order)
  return order
}

function removePurchasedCartQuantities(order: OrderRecord) {
  const cart = findCart({ userId: order.userId })
  if (!cart) return

  for (const purchased of order.items) {
    const index = cart.items.findIndex((item) => item.nftId === purchased.nftId && item.editionId === purchased.editionId)
    if (index === -1) continue
    const cartItem = cart.items[index]
    if (!cartItem) continue
    const remaining = cartItem.quantity - purchased.quantity
    if (remaining <= 0) cart.items.splice(index, 1)
    else cartItem.quantity = remaining
  }

  cart.updatedAt = nowIso()
}

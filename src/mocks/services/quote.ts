import Decimal from 'decimal.js-light'
import type { Quote } from '@/shared/contracts/quote'
import { commit, getDb, getActiveScenario, nextCounter, nowIso } from '@/mocks/db/store'
import type { CartRecord, QuoteItemRecord, QuoteRecord } from '@/mocks/db/types'
import { conflict, validationError } from '@/mocks/lib/errors'
import { getScenarioConfig } from '@/mocks/scenarios'
import { cartFingerprint } from './cart'

const NETWORK_FEE_ETH = '0.0025'
const QUOTE_TTL_MS = 5 * 60 * 1000

function toQuote(record: QuoteRecord): Quote {
  return {
    cartId: record.cartId,
    currency: 'ETH',
    subtotalEth: record.subtotalEth,
    discountEth: record.discountEth,
    networkFeeEth: record.networkFeeEth,
    totalEth: record.totalEth,
    ...(record.coupon ? { coupon: { ...record.coupon } } : {}),
    items: record.items.map((item) => ({ ...item })),
    expiresAt: record.expiresAt,
    version: record.version,
  }
}

function computeDiscount(subtotal: Decimal, coupon: { type: 'percent' | 'fixed'; value: string }): Decimal {
  if (coupon.type === 'percent') {
    return subtotal.times(new Decimal(coupon.value)).dividedBy(100)
  }
  const fixed = new Decimal(coupon.value)
  return fixed.lessThan(subtotal) ? fixed : subtotal
}

export function createQuote(cart: CartRecord, couponCode?: string): Quote {
  const db = getDb()
  if (cart.items.length === 0) throw validationError('Cart is empty')

  const config = getScenarioConfig(getActiveScenario())
  const normalizedCoupon = couponCode?.trim().toUpperCase()
  let discount = new Decimal(0)
  let couponResult: QuoteRecord['coupon']

  if (normalizedCoupon) {
    const coupon = db.coupons[normalizedCoupon]
    if (config.rejectCoupons || !coupon) {
      throw validationError('Coupon code is invalid', [
        { field: 'couponCode', code: 'COUPON_INVALID', message: 'Coupon code is invalid' },
      ])
    }
    if (Date.parse(coupon.expiresAt) <= Date.now()) {
      throw validationError('Coupon code has expired', [
        { field: 'couponCode', code: 'COUPON_EXPIRED', message: 'Coupon code has expired' },
      ])
    }
    couponResult = { code: coupon.code, status: 'valid' }
  }

  const items: QuoteItemRecord[] = []
  let subtotal = new Decimal(0)

  for (const item of cart.items) {
    const edition = db.editions[item.editionId]
    const nft = db.nfts[item.nftId]
    if (!edition || !nft) {
      throw conflict('An item in your cart is no longer available', [
        { field: 'items', code: 'ITEM_UNAVAILABLE', message: 'A cart item is no longer available' },
      ])
    }
    if (edition.availableQty < item.quantity) {
      throw conflict('An item in your cart no longer has enough stock', [
        { code: 'INSUFFICIENT_STOCK', message: `${nft.name} only has ${edition.availableQty} left` },
      ])
    }

    const unitPrice = new Decimal(edition.priceEth)
    const lineTotal = unitPrice.times(item.quantity)
    subtotal = subtotal.plus(lineTotal)
    items.push({
      nftId: item.nftId,
      editionId: item.editionId,
      quantity: item.quantity,
      unitPriceEth: edition.priceEth,
      lineTotalEth: lineTotal.toFixed(),
    })
  }

  if (normalizedCoupon) {
    const coupon = db.coupons[normalizedCoupon]
    if (coupon) discount = computeDiscount(subtotal, coupon)
  }

  const subtotalEth = subtotal.toFixed()
  const discountEth = discount.toFixed()
  const totalEth = subtotal.minus(discount).plus(new Decimal(NETWORK_FEE_ETH)).toFixed()

  const createdAt = nowIso()
  const record: QuoteRecord = {
    cartId: cart.id,
    currency: 'ETH',
    subtotalEth,
    discountEth,
    networkFeeEth: NETWORK_FEE_ETH,
    totalEth,
    ...(couponResult ? { coupon: couponResult } : {}),
    items,
    expiresAt: new Date(Date.now() + QUOTE_TTL_MS).toISOString(),
    version: nextCounter(`quote:${cart.id}`),
    createdAt,
    cartFingerprint: cartFingerprint(cart, db.editions),
  }

  db.quotes[cart.id] = record
  cart.couponCode = normalizedCoupon
  cart.updatedAt = createdAt
  commit()
  return toQuote(record)
}

export function getQuote(cartId: string): QuoteRecord | undefined {
  return getDb().quotes[cartId]
}

export function quoteToResponse(record: QuoteRecord): Quote {
  return toQuote(record)
}

import { createOrderRequestSchema, orderSchema, type CreateOrderRequest } from '@/shared/contracts/orders'
import { buildOrderIdempotencyFingerprint, getOrCreateIdempotencyKey } from '@/shared/lib/idempotency'
import { getAuthToken } from '@/shared/lib/storage'
import { http, parseResponse } from './http'
import type { AxiosRequestConfig } from 'axios'

export interface CreateOrderOptions extends AxiosRequestConfig {
  idempotencyKey?: string
}

function checkoutIdempotencyScope(input: CreateOrderRequest) {
  // Token gives per-session isolation; cartId keeps key stable for the same checkout attempt.
  const token = getAuthToken()
  const actor = token ? token.slice(0, 16) : 'anonymous'
  return `checkout:${actor}:${input.cartId}`
}

function orderFingerprint(payload: CreateOrderRequest) {
  return buildOrderIdempotencyFingerprint({
    quoteVersion: payload.quoteVersion,
    cartId: payload.cartId,
    couponCode: payload.couponCode ?? null,
    wallet: payload.wallet,
  })
}

/**
 * Same deterministic key used by `createOrder`, exposed so a checkout attempt
 * can be retried with the exact same idempotency key.
 */
export function getCheckoutIdempotencyKey(input: CreateOrderRequest) {
  const payload = createOrderRequestSchema.parse(input)
  return getOrCreateIdempotencyKey(checkoutIdempotencyScope(payload), orderFingerprint(payload))
}

export async function createOrder(input: CreateOrderRequest, options: CreateOrderOptions = {}) {
  const payload = createOrderRequestSchema.parse(input)
  const computedKey = getOrCreateIdempotencyKey(checkoutIdempotencyScope(payload), orderFingerprint(payload))
  const { idempotencyKey, headers, ...axiosConfig } = options

  const response = await http.post('/orders', payload, {
    ...axiosConfig,
    headers: {
      ...(headers as Record<string, string> | undefined),
      'Idempotency-Key': idempotencyKey ?? computedKey,
    },
  })
  return parseResponse(orderSchema, response.data)
}

export async function getOrder(orderId: string, signal?: AbortSignal) {
  const response = await http.get(`/orders/${encodeURIComponent(orderId)}`, { signal })
  return parseResponse(orderSchema, response.data)
}

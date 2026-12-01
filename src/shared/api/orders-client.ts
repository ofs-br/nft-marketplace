import { createOrderRequestSchema, orderSchema, type CreateOrderRequest } from '@/shared/contracts/orders'
import { http, parseResponse, type RequestOptions } from './http'

export async function createOrder(input: CreateOrderRequest, options: RequestOptions = {}) {
  const response = await http.post('/orders', createOrderRequestSchema.parse(input), options)
  return parseResponse(orderSchema, response.data)
}

export async function getOrder(orderId: string, signal?: AbortSignal) {
  const response = await http.get(`/orders/${encodeURIComponent(orderId)}`, { signal })
  return parseResponse(orderSchema, response.data)
}

import { addCartItemRequestSchema, cartSchema, updateCartItemRequestSchema, type AddCartItemRequest, type UpdateCartItemRequest } from '@/shared/contracts/cart'
import { http, parseResponse } from './http'

export async function getCart(signal?: AbortSignal) {
  const response = await http.get('/cart', { signal })
  return parseResponse(cartSchema, response.data)
}

export async function addCartItem(input: AddCartItemRequest) {
  const response = await http.post('/cart/items', addCartItemRequestSchema.parse(input))
  return parseResponse(cartSchema, response.data)
}

export async function updateCartItem(itemId: string, input: UpdateCartItemRequest) {
  const response = await http.patch(`/cart/items/${encodeURIComponent(itemId)}`, updateCartItemRequestSchema.parse(input))
  return parseResponse(cartSchema, response.data)
}

export async function removeCartItem(itemId: string) {
  const response = await http.delete(`/cart/items/${encodeURIComponent(itemId)}`)
  return parseResponse(cartSchema, response.data)
}

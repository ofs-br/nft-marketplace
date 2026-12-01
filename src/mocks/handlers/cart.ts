import { http, HttpResponse } from 'msw'
import { addCartItemRequestSchema, cartSchema, updateCartItemRequestSchema } from '@/shared/contracts/cart'
import { quoteRequestSchema, quoteSchema } from '@/shared/contracts/quote'
import { applyScenarioNetwork } from '@/mocks/lib/network'
import { parseJsonBody } from '@/mocks/lib/request'
import { handleApi } from '@/mocks/lib/responses'
import { addItem, getCartResponse, removeItem, resolveCartScope, updateItem, getOrCreateCart } from '@/mocks/services/cart'
import { createQuote } from '@/mocks/services/quote'

export const cartHandlers = [
  http.get('/api/cart', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() => HttpResponse.json(cartSchema.parse(getCartResponse(request))))
  }),

  http.post('/api/cart/items', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(async () => {
      const input = await parseJsonBody(request, addCartItemRequestSchema)
      return HttpResponse.json(cartSchema.parse(addItem(request, input)))
    })
  }),

  http.patch('/api/cart/items/:itemId', async ({ request, params }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(async () => {
      const input = await parseJsonBody(request, updateCartItemRequestSchema)
      return HttpResponse.json(cartSchema.parse(updateItem(request, String(params.itemId), input)))
    })
  }),

  http.delete('/api/cart/items/:itemId', async ({ request, params }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() => HttpResponse.json(cartSchema.parse(removeItem(request, String(params.itemId)))))
  }),

  http.post('/api/cart/quote', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(async () => {
      const input = await parseJsonBody(request, quoteRequestSchema)
      const cart = getOrCreateCart(resolveCartScope(request))
      return HttpResponse.json(quoteSchema.parse(createQuote(cart, input.couponCode)))
    })
  }),
]

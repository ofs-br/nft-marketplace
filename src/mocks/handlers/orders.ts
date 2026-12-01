import { http, HttpResponse } from 'msw'
import { createOrderRequestSchema, orderSchema } from '@/shared/contracts/orders'
import { applyScenarioNetwork } from '@/mocks/lib/network'
import { parseJsonBody } from '@/mocks/lib/request'
import { handleApi } from '@/mocks/lib/responses'
import { createOrder, getOrder } from '@/mocks/services/orders'

export const ordersHandlers = [
  http.post('/api/orders', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(async () => {
      const input = await parseJsonBody(request, createOrderRequestSchema)
      const idempotencyKey = request.headers.get('idempotency-key') ?? undefined
      const result = createOrder(request, input, idempotencyKey)
      if (result.simulateTimeout) {
        return HttpResponse.error()
      }
      return HttpResponse.json(orderSchema.parse(result.order), { status: 201 })
    })
  }),

  http.get('/api/orders/:orderId', async ({ request, params }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() => HttpResponse.json(orderSchema.parse(getOrder(request, String(params.orderId)))))
  }),
]

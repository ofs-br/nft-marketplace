import { http, HttpResponse } from 'msw'
import {
  authResponseSchema,
  loginRequestSchema,
  logoutResponseSchema,
  sessionResponseSchema,
  signupRequestSchema,
} from '@/shared/contracts/auth'
import { applyScenarioNetwork } from '@/mocks/lib/network'
import { handleApi } from '@/mocks/lib/responses'
import { getGuestId, parseJsonBody } from '@/mocks/lib/request'
import { getSessionResponse, login, logout, signup } from '@/mocks/services/auth'
import { mergeGuestCart } from '@/mocks/services/cart'

export const authHandlers = [
  http.post('/api/auth/signup', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(async () => {
      const input = await parseJsonBody(request, signupRequestSchema)
      const result = signup(input)
      const guestId = getGuestId(request)
      if (guestId) mergeGuestCart(guestId, result.session.userId)
      return HttpResponse.json(authResponseSchema.parse(result), { status: 201 })
    })
  }),

  http.post('/api/auth/login', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(async () => {
      const input = await parseJsonBody(request, loginRequestSchema)
      const result = login(input)
      const guestId = getGuestId(request)
      if (guestId) mergeGuestCart(guestId, result.session.userId)
      return HttpResponse.json(authResponseSchema.parse(result))
    })
  }),

  http.get('/api/auth/session', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() => HttpResponse.json(sessionResponseSchema.parse(getSessionResponse(request))))
  }),

  http.post('/api/auth/logout', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() => HttpResponse.json(logoutResponseSchema.parse(logout(request))))
  }),
]

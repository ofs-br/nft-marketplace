import { http, HttpResponse } from 'msw'
import { authHandlers } from './auth'
import { cartHandlers } from './cart'
import { catalogHandlers } from './catalog'
import { favoritesHandlers } from './favorites'
import { mockControlHandlers } from './mock-control'
import { ordersHandlers } from './orders'
import { profileHandlers, walletsHandlers } from './profile'
import { socketHandlers } from '@/mocks/socket'

const healthHandler = http.get('/api/health', () => HttpResponse.json({ ok: true }))

export const handlers = [
  healthHandler,
  ...authHandlers,
  ...catalogHandlers,
  ...favoritesHandlers,
  ...cartHandlers,
  ...ordersHandlers,
  ...profileHandlers,
  ...walletsHandlers,
  ...mockControlHandlers,
  ...socketHandlers,
]

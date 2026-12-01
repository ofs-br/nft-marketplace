import type { toSocketIo } from '@mswjs/socket.io-binding'
import type { RealtimeEvent } from '@/shared/contracts/events'
import { commit, getDb } from '@/mocks/db/store'

type Duplex = ReturnType<typeof toSocketIo>

export interface MockSocketClient {
  id: string
  userId?: string
  io: Duplex
}

const clients = new Map<string, MockSocketClient>()

export function registerSocketClient(id: string, io: Duplex): MockSocketClient {
  const client: MockSocketClient = { id, io }
  clients.set(id, client)
  return client
}

export function unregisterSocketClient(id: string) {
  clients.delete(id)
}

export function authenticateSocketClient(id: string, token: string | undefined): boolean {
  const client = clients.get(id)
  if (!client) return false
  if (!token) {
    client.userId = undefined
    return false
  }

  const session = getDb().sessions[token]
  if (!session || Date.parse(session.expiresAt) <= Date.now()) return false

  client.userId = session.userId
  client.io.client.emit('session.authenticated', { userId: session.userId })
  return true
}

export function clearSocketClientAuth(id: string) {
  const client = clients.get(id)
  if (client) client.userId = undefined
}

export function clearAllSocketClientAuth() {
  for (const client of clients.values()) client.userId = undefined
}

export function socketClientCount(): number {
  return clients.size
}

export function clearSocketClients() {
  clients.clear()
}

/**
 * Broadcasts a domain event to connected clients. Order events are scoped to the
 * owner's connection so users never observe each other's orders.
 */
export function broadcastRealtimeEvent(event: RealtimeEvent) {
  for (const client of clients.values()) {
    if (event.type === 'order.updated' && event.resource.userId !== client.userId) continue
    client.io.client.emit(event.type, event)
  }
  getDb()
  commit()
}

import { ws } from 'msw'
import { toSocketIo } from '@mswjs/socket.io-binding'
import {
  authenticateSocketClient,
  clearSocketClientAuth,
  registerSocketClient,
  unregisterSocketClient,
} from './registry'

/**
 * Socket.IO-compatible mock binding.
 *
 * The app uses the real `socket.io-client` with the WebSocket transport only
 * (`transports: ['websocket']`). MSW intercepts the WebSocket upgrade and
 * `@mswjs/socket.io-binding` performs the Engine.IO/Socket.IO handshake and
 * encodes/decodes event packets. Limitations are documented in ARCHITECTURE.md.
 */
// MSW removes the `/socket.io/` protocol prefix before matching a WebSocket URL.
export const socketLink = ws.link(/\/$/)

function readToken(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object' || !('token' in payload)) return undefined
  const token = (payload as { token?: unknown }).token
  return typeof token === 'string' ? token : undefined
}

export const socketHandlers = [
  socketLink.addEventListener('connection', (connection) => {
    const io = toSocketIo(connection)
    const client = registerSocketClient(connection.client.id, io)

    io.client.on('session.authenticate', (_messageEvent, payload: unknown) => {
      authenticateSocketClient(client.id, readToken(payload))
    })

    io.client.on('session.logout', () => {
      clearSocketClientAuth(client.id)
    })

    connection.client.addEventListener('close', () => {
      unregisterSocketClient(client.id)
    })
  }),
]

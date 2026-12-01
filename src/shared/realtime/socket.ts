import { io, type Socket } from 'socket.io-client'
import { env } from '@/shared/config/env'
import { getAuthToken } from '@/shared/lib/storage'

let socket: Socket | null = null

/**
 * Real socket.io-client. MSW's Socket.IO binding only supports the WebSocket
 * transport, so polling is intentionally disabled.
 */
export function getSocket() {
  if (!socket) {
    socket = io({
      path: env.socketPath,
      transports: ['websocket'],
      autoConnect: false,
      reconnection: true,
      reconnectionDelay: 500,
      reconnectionDelayMax: 2_000,
    })

    socket.on('connect', () => {
      const token = getAuthToken()
      if (token) socket?.emit('session.authenticate', { token })
    })
  }
  return socket
}

export function connectSocket() {
  const s = getSocket()
  if (!s.connected) s.connect()
  return s
}

/** Re-sends the current session (or logs out) on the existing connection. */
export function syncSocketAuth() {
  const s = getSocket()
  if (!s.connected) return
  const token = getAuthToken()
  if (token) s.emit('session.authenticate', { token })
  else s.emit('session.logout')
}

export function disconnectSocket() {
  if (socket) {
    socket.off()
    socket.disconnect()
    socket = null
  }
}

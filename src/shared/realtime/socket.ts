import { io, type Socket } from 'socket.io-client'
import { env } from '@/shared/config/env'

let socket: Socket | null = null

export function getSocket() {
  if (!socket) {
    socket = io(env.apiBaseUrl, {
      autoConnect: false,
      // Integration point: MSW Socket.IO binding/transport is configured in mock layer, not in UI.
      transports: ['websocket', 'polling'],
    })
  }
  return socket
}

export function connectSocket() {
  const s = getSocket()
  if (!s.connected) s.connect()
  return s
}

export function disconnectSocket() {
  if (socket) {
    socket.off()
    socket.disconnect()
    socket = null
  }
}

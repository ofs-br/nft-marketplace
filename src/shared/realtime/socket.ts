import { io, type Socket } from 'socket.io-client'
import { env } from '@/shared/config/env'

let socket: Socket | null = null

export function getSocket() {
  if (!socket) {
    socket = io(env.apiBaseUrl, {
      autoConnect: false,
      // In MSW/browser mock setups this may be adapted by binding; transport documented in ARCHITECTURE.md.
      transports: ['websocket', 'polling'],
    })
  }
  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.off()
    socket.disconnect()
    socket = null
  }
}

import { useEffect } from 'react'
import { useAuthSession } from '@/features/auth/hooks/use-auth-session'
import { connectSocket, disconnectSocket, syncSocketAuth } from '@/shared/realtime/socket'

export function RealtimeLifecycle() {
  const { session } = useAuthSession()

  useEffect(() => {
    const socket = connectSocket()
    return () => {
      // In dev StrictMode this may run once; disconnect fully to avoid leaked listeners.
      // A future PR can switch to ref-counted connection if needed.
      disconnectSocket()
      void socket
    }
  }, [])

  useEffect(() => {
    syncSocketAuth()
  }, [session?.expiresAt, session?.user.id])

  return null
}

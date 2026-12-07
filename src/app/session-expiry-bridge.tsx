import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { notify } from '@/shared/lib/notify'
import { onAuthExpired } from '@/shared/api/http'
import { buildLoginRedirect } from '@/shared/lib/guards'
import { clearPrivateQueriesOnLogout } from '@/shared/query/invalidation'
import { queryKeys } from '@/shared/query/keys'
import { syncSocketAuth } from '@/shared/realtime/socket'

export function SessionExpiryBridge() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useRouterState({ select: (state) => state.location })

  useEffect(() => {
    return onAuthExpired(() => {
      void (async () => {
        queryClient.setQueryData(queryKeys.auth.session(), null)
        await clearPrivateQueriesOnLogout(queryClient)
        syncSocketAuth()

        const path = location.pathname
        if (path === '/login' || path === '/signup') return

        notify.error('Sua sessão expirou. Entre novamente para continuar.')
        const search = typeof location.searchStr === 'string' ? location.searchStr : ''
        const hash = typeof location.hash === 'string' ? location.hash : ''
        const redirect = `${location.pathname}${search}${hash}`
        void navigate(buildLoginRedirect(redirect))
      })()
    })
  }, [location.hash, location.pathname, location.searchStr, navigate, queryClient])

  return null
}

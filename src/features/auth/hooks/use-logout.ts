import { useMutation, useQueryClient } from '@tanstack/react-query'
import { notify } from '@/shared/lib/notify'
import { logout } from '@/shared/api/auth-client'
import { clearAuthToken } from '@/shared/lib/storage'
import { queryKeys } from '@/shared/query/keys'
import { clearPrivateQueriesOnLogout } from '@/shared/query/invalidation'
import { syncSocketAuth } from '@/shared/realtime/socket'

interface UseLogoutOptions {
  onSuccess?: () => void
}

export function useLogout({ onSuccess }: UseLogoutOptions = {}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await logout().catch(() => undefined)
    },
    onSuccess: async () => {
      clearAuthToken()
      await clearPrivateQueriesOnLogout(queryClient)
      queryClient.setQueryData(queryKeys.auth.session(), null)
      syncSocketAuth()
      notify.info('Você saiu da sua conta.')
      onSuccess?.()
    },
  })
}

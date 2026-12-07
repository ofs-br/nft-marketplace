import { useMutation, useQueryClient } from '@tanstack/react-query'
import { notify } from '@/shared/lib/notify'
import { login } from '@/shared/api/auth-client'
import type { AuthResponse } from '@/shared/contracts/auth'
import { setAuthToken } from '@/shared/lib/storage'
import { queryKeys } from '@/shared/query/keys'
import { syncSocketAuth } from '@/shared/realtime/socket'

interface UseLoginOptions {
  onSuccess?: (response: AuthResponse) => void
}

export function useLogin({ onSuccess }: UseLoginOptions = {}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: login,
    onSuccess: (response) => {
      setAuthToken(response.session.token)
      queryClient.setQueryData(queryKeys.auth.session(), {
        user: response.user,
        expiresAt: response.session.expiresAt,
      })

      void Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.cart.all() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.quote.all() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.favorites.all() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all() }),
      ])

      notify.success('Login realizado com sucesso.', {
        description: 'Bem-vindo de volta.',
      })
      syncSocketAuth()
      onSuccess?.(response)
    },
  })
}

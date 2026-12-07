import { useMutation, useQueryClient } from '@tanstack/react-query'
import { notify } from '@/shared/lib/notify'
import { signup } from '@/shared/api/auth-client'
import type { AuthResponse } from '@/shared/contracts/auth'
import { setAuthToken } from '@/shared/lib/storage'
import { queryKeys } from '@/shared/query/keys'
import { syncSocketAuth } from '@/shared/realtime/socket'

interface UseSignupOptions {
  onSuccess?: (response: AuthResponse) => void
}

export function useSignup({ onSuccess }: UseSignupOptions = {}) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: signup,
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

      notify.success('Conta criada com sucesso.', {
        description: 'Você já está conectado.',
      })
      syncSocketAuth()
      onSuccess?.(response)
    },
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changePassword } from '@/shared/api/profile-client'
import type { ChangePasswordRequest, Profile } from '@/shared/contracts/profile'
import { notify } from '@/shared/lib/notify'
import { queryKeys } from '@/shared/query/keys'

export function useChangePassword() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ChangePasswordRequest) => changePassword(input),
    onSuccess: (profile: Profile) => {
      queryClient.setQueryData(queryKeys.profile.current(profile.userId), profile)
      notify.success('Senha alterada.', {
        description: 'Sua sessão continua ativa com a nova senha.',
      })
    },
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateProfile } from '@/shared/api/profile-client'
import type { SessionResponse } from '@/shared/contracts/auth'
import type { Profile, UpdateProfileRequest } from '@/shared/contracts/profile'
import { notify } from '@/shared/lib/notify'
import { queryKeys } from '@/shared/query/keys'

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: UpdateProfileRequest) => updateProfile(input),
    onSuccess: (profile: Profile) => {
      queryClient.setQueryData(queryKeys.profile.current(profile.userId), profile)
      queryClient.setQueryData<SessionResponse | null>(queryKeys.auth.session(), (current) => {
        if (!current?.user) return current
        return {
          ...current,
          user: {
            ...current.user,
            name: profile.name,
            email: profile.email,
            ...(profile.avatarUrl ? { avatarUrl: profile.avatarUrl } : {}),
          },
        }
      })
      notify.success('Perfil atualizado.', {
        description: 'Suas informações foram salvas.',
      })
    },
  })
}

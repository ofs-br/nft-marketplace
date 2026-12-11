import { useQuery } from '@tanstack/react-query'
import { getProfile } from '@/shared/api/profile-client'
import { useAuthSession } from '@/features/auth/hooks/use-auth-session'
import { queryKeys } from '@/shared/query/keys'

export function useProfile() {
  const { user } = useAuthSession()
  const userId = user?.id ?? 'anonymous'

  return useQuery({
    queryKey: queryKeys.profile.current(userId),
    queryFn: ({ signal }) => getProfile(signal),
    enabled: Boolean(user),
    staleTime: 30_000,
  })
}

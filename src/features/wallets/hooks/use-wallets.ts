import { useQuery } from '@tanstack/react-query'
import { listWallets } from '@/shared/api/wallets-client'
import { useAuthSession } from '@/features/auth/hooks/use-auth-session'
import { queryKeys } from '@/shared/query/keys'

export function useWallets() {
  const { user } = useAuthSession()
  const userId = user?.id ?? 'anonymous'

  return useQuery({
    queryKey: queryKeys.wallets.list(userId),
    queryFn: ({ signal }) => listWallets(signal),
    enabled: Boolean(user),
    staleTime: 30_000,
  })
}

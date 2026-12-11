import { createFileRoute, redirect } from '@tanstack/react-router'
import { WalletsPage } from '@/features/wallets/components/wallets-page'
import { requireAuth } from '@/features/auth/session'
import { getSafeInternalRedirect } from '@/shared/lib/guards'

export const Route = createFileRoute('/wallets')({
  beforeLoad: async ({ context, location }) => {
    const session = await requireAuth(context.queryClient)
    if (!session) {
      throw redirect({ to: '/login', search: { redirect: getSafeInternalRedirect(location.href, '/wallets') } })
    }
  },
  component: WalletsPage,
})

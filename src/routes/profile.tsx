import { createFileRoute, redirect } from '@tanstack/react-router'
import { ProfilePage } from '@/features/profile/components/profile-page'
import { requireAuth } from '@/features/auth/session'
import { getSafeInternalRedirect } from '@/shared/lib/guards'

export const Route = createFileRoute('/profile')({
  beforeLoad: async ({ context, location }) => {
    const session = await requireAuth(context.queryClient)
    if (!session) {
      throw redirect({ to: '/login', search: { redirect: getSafeInternalRedirect(location.href, '/profile') } })
    }
  },
  component: ProfilePage,
})

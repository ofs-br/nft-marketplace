import { createFileRoute, redirect } from '@tanstack/react-router'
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

function ProfilePage() {
  return (
    <section className="space-y-3">
      <h1 className="text-headline-sm font-semibold">Profile</h1>
      <p className="text-muted-foreground">Protected profile scaffold. Will support data/avatar/password editing with API validation and mobile layout.</p>
    </section>
  )
}

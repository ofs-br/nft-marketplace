import { createFileRoute, redirect } from '@tanstack/react-router'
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

function WalletsPage() {
  return (
    <section className="space-y-3">
      <h1 className="text-headline-sm font-semibold">Wallets</h1>
      <p className="text-muted-foreground">Protected wallets scaffold. Will support primary/secondary wallet create/edit and network selection in checkout.</p>
    </section>
  )
}

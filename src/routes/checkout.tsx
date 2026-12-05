import { createFileRoute, redirect } from '@tanstack/react-router'
import { requireAuth } from '@/features/auth/session'
import { getSafeInternalRedirect } from '@/shared/lib/guards'

export const Route = createFileRoute('/checkout')({
  beforeLoad: async ({ context, location }) => {
    const session = await requireAuth(context.queryClient)
    if (!session) {
      throw redirect({
        to: '/login',
        search: { redirect: getSafeInternalRedirect(location.href, '/checkout') },
      })
    }
  },
  component: CheckoutPage,
})

function CheckoutPage() {
  return (
    <section className="space-y-3">
      <h1 className="text-headline-sm font-semibold">Checkout</h1>
      <p className="text-muted-foreground">Protected checkout scaffold. Auth guard, quote revalidation, idempotent order submit, and wallet simulation will be implemented.</p>
    </section>
  )
}

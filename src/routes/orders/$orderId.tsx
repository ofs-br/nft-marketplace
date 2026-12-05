import { createFileRoute, redirect } from '@tanstack/react-router'
import { requireAuth } from '@/features/auth/session'
import { getSafeInternalRedirect } from '@/shared/lib/guards'

export const Route = createFileRoute('/orders/$orderId')({
  beforeLoad: async ({ context, location }) => {
    const session = await requireAuth(context.queryClient)
    if (!session) {
      throw redirect({ to: '/login', search: { redirect: getSafeInternalRedirect(location.href, '/orders') } })
    }
  },
  component: OrderPage,
})

function OrderPage() {
  const { orderId } = Route.useParams()
  return (
    <section className="space-y-3">
      <h1 className="text-headline-sm font-semibold">Order Confirmation</h1>
      <p className="text-muted-foreground">Order {orderId} scaffold. Will render pending/confirmed/refused states and immutable receipt snapshot.</p>
    </section>
  )
}

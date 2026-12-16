import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthSession } from '@/features/auth/hooks/use-auth-session'
import { requireAuth } from '@/features/auth/session'
import { getSafeInternalRedirect } from '@/shared/lib/guards'
import { OrderReceiptPage } from '@/features/orders/components/order-receipt-page'

export const Route = createFileRoute('/orders/$orderId')({
  beforeLoad: async ({ context, location }) => {
    const session = await requireAuth(context.queryClient)
    if (!session) {
      throw redirect({ to: '/login', search: { redirect: getSafeInternalRedirect(location.href, '/') } })
    }
  },
  component: OrderPage,
})

function OrderPage() {
  const { orderId } = Route.useParams()
  const { user } = useAuthSession()
  if (!user) return null
  return <OrderReceiptPage orderId={orderId} userId={user.id} />
}

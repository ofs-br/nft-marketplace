import { createFileRoute, redirect } from '@tanstack/react-router'
import { CheckoutPage } from '@/features/checkout/components/checkout-page'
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

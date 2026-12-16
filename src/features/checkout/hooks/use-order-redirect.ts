import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { readCheckoutOrderId } from '../lib/checkout-storage'

/**
 * Option 2.A: there is one canonical confirmation page. If a checkout attempt
 * already created an order, coming back to checkout resumes at its receipt
 * instead of starting a second order.
 */
export function useOrderRedirect(userId: string) {
  const navigate = useNavigate()

  useEffect(() => {
    const orderId = readCheckoutOrderId(userId)
    if (!orderId) return
    void navigate({ to: '/orders/$orderId', params: { orderId } })
  }, [navigate, userId])
}

import { useEffect, useRef } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Skeleton } from '@/components/shared/skeleton'
import { clearCheckoutOrderId } from '@/features/checkout/lib/checkout-storage'
import type { ApiError } from '@/shared/contracts/common'
import { queryKeys } from '@/shared/query/keys'
import { useOrder } from '../hooks/use-order'
import { isTerminalOrderStatus } from '../lib/order-status'
import { OrderReceipt } from './order-receipt'
import { PendingOrderCard, RefusedOrderCard } from './order-status-card'

interface OrderReceiptPageProps {
  orderId: string
  userId: string
}

export function OrderReceiptPage({ orderId, userId }: OrderReceiptPageProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const orderQuery = useOrder(orderId, userId)
  const order = orderQuery.data
  const invalidated = useRef<string | null>(null)

  const status = (orderQuery.error as Partial<ApiError> | undefined)?.status
  const code = (orderQuery.error as Partial<ApiError> | undefined)?.code
  const denied = status === 403 || code === 'FORBIDDEN'
  const missing = status === 404 || code === 'NOT_FOUND'

  useEffect(() => {
    if (missing || denied) clearCheckoutOrderId(userId)
  }, [denied, missing, userId])

  useEffect(() => {
    if (!order) return
    if (isTerminalOrderStatus(order.status)) clearCheckoutOrderId(userId)
    if (order.status === 'confirmed' && invalidated.current !== order.id) {
      invalidated.current = order.id
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all() })
      void queryClient.invalidateQueries({ queryKey: queryKeys.quote.all() })
    }
  }, [order, queryClient, userId])

  const close = () => {
    void navigate({ to: '/', search: { page: 1 }, hash: 'catalogo' })
  }

  const retry = () => {
    clearCheckoutOrderId(userId)
    void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all() })
    void queryClient.invalidateQueries({ queryKey: queryKeys.quote.all() })
    void navigate({ to: '/checkout' })
  }

  if (orderQuery.isPending) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center px-page-margin py-section">
        <div className="w-full max-w-container-order-receipt space-y-gutter-md">
          <Skeleton className="h-order-receipt-header w-full rounded-control" />
          <Skeleton className="h-control w-full rounded-control" />
        </div>
      </div>
    )
  }

  if (missing || denied) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center px-page-margin py-section">
        <EmptyState
          className="w-full max-w-container-order-receipt"
          title={missing ? 'Pedido não encontrado' : 'Você não tem acesso a este pedido'}
          description={
            missing
              ? 'O pedido pode ter sido removido ou o link está incorreto.'
              : 'Este pedido pertence a outra conta.'
          }
          action={
            <Button asChild className="mt-gutter-md">
              <Link to="/" search={{ page: 1 }} hash="catalogo">
                Explorar o mercado
              </Link>
            </Button>
          }
        />
      </div>
    )
  }

  if (orderQuery.isError || !order) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center px-page-margin py-section">
        <ErrorState
          className="w-full max-w-container-order-receipt"
          title="Não foi possível carregar o pedido."
          description={
            (orderQuery.error as Partial<ApiError> | undefined)?.message ??
            'Verifique sua conexão e tente novamente.'
          }
          onRetry={() => void orderQuery.refetch()}
        />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center px-page-margin py-section">
      {order.status === 'confirmed' ? (
        <OrderReceipt order={order} onClose={close} />
      ) : order.status === 'refused' ? (
        <RefusedOrderCard order={order} onRetry={retry} />
      ) : (
        <PendingOrderCard order={order} isFetching={orderQuery.isFetching} onRefresh={() => void orderQuery.refetch()} />
      )}
    </div>
  )
}

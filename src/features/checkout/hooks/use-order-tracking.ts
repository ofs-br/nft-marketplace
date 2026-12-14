import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getOrder } from '@/shared/api/orders-client'
import type { ApiError } from '@/shared/contracts/common'
import type { Order } from '@/shared/contracts/orders'
import { queryKeys } from '@/shared/query/keys'
import {
  clearCheckoutOrderId,
  readCheckoutOrderId,
  saveCheckoutOrderId,
} from '../lib/checkout-storage'

export type CheckoutStage = 'form' | 'pending' | 'confirmed' | 'refused'

const ORDER_POLL_INTERVAL_MS = 1_500
const ORDER_ERROR_RETRY_MS = 3_000

/**
 * Tracks the order created by this checkout attempt. The id survives a refresh
 * through `sessionStorage`, scoped by user, so a pending payment is resumed
 * instead of creating a duplicate order. The query cache is the source of
 * truth: stage and order are derived from it, so polling updates the UI
 * without mirroring state.
 */
export function useOrderTracking(userId: string) {
  const queryClient = useQueryClient()
  const [orderId, setOrderId] = useState<string | undefined>(() => readCheckoutOrderId(userId))

  const orderQuery = useQuery({
    queryKey: queryKeys.orders.detail(userId, orderId ?? 'none'),
    queryFn: ({ signal }) => getOrder(orderId as string, signal),
    enabled: Boolean(orderId),
    retry: (failureCount, error) => {
      const apiError = error as Partial<ApiError>
      if (apiError.status === 404 || apiError.status === 403) return false
      return failureCount < 1
    },
    refetchInterval: (query) => {
      const status = query.state.data?.status
      if (status && status !== 'pending') return false
      if (query.state.status === 'error') return ORDER_ERROR_RETRY_MS
      return status === 'pending' ? ORDER_POLL_INTERVAL_MS : false
    },
  })

  const verifyError = (orderQuery.error as ApiError | null) ?? null
  const missing = verifyError?.status === 404 || verifyError?.status === 403
  const activeOrderId = missing ? undefined : orderId
  const order = activeOrderId ? (orderQuery.data ?? null) : null

  const stage: CheckoutStage = missing
    ? 'form'
    : order
      ? order.status
      : activeOrderId
        ? 'pending'
        : 'form'

  useEffect(() => {
    if (!missing) return
    clearCheckoutOrderId(userId)
  }, [missing, userId])

  useEffect(() => {
    if (!order || order.status === 'pending') return
    clearCheckoutOrderId(userId)
    if (order.status === 'confirmed') {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all() })
    }
  }, [order, queryClient, userId])

  const start = (created: Order) => {
    queryClient.setQueryData(queryKeys.orders.detail(userId, created.id), created)
    saveCheckoutOrderId(userId, created.id)
    setOrderId(created.id)
  }

  const reset = async () => {
    clearCheckoutOrderId(userId)
    const previousId = orderId
    setOrderId(undefined)
    if (previousId) {
      queryClient.removeQueries({ queryKey: queryKeys.orders.detail(userId, previousId) })
    }
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all() }),
      queryClient.invalidateQueries({ queryKey: queryKeys.quote.all() }),
    ])
  }

  return {
    stage,
    order,
    orderId: activeOrderId,
    isVerifying: orderQuery.isFetching,
    verifyError,
    start,
    reset,
    refresh: () => void orderQuery.refetch(),
  }
}

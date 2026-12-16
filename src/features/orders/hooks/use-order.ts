import { useQuery } from '@tanstack/react-query'
import { getOrder } from '@/shared/api/orders-client'
import type { ApiError } from '@/shared/contracts/common'
import { queryKeys } from '@/shared/query/keys'
import { isTerminalOrderStatus } from '../lib/order-status'

const ORDER_POLL_INTERVAL_MS = 1_500

export function useOrder(orderId: string, userId?: string) {
  return useQuery({
    queryKey: queryKeys.orders.detail(userId ?? 'anonymous', orderId),
    queryFn: ({ signal }) => getOrder(orderId, signal),
    enabled: Boolean(userId && orderId),
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status && !isTerminalOrderStatus(status) ? ORDER_POLL_INTERVAL_MS : false
    },
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: (failureCount, error) => {
      const status = (error as Partial<ApiError>)?.status
      if (status === 403 || status === 404) return false
      return failureCount < 2
    },
  })
}

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { createQuote } from '@/shared/api/quote-client'
import type { ApiError } from '@/shared/contracts/common'
import { queryKeys } from '@/shared/query/keys'

export function useCartQuote(cartId: string | undefined, couponCode?: string, enabled = true) {
  const normalizedCoupon = couponCode?.trim() || undefined
  return useQuery({
    queryKey: queryKeys.quote.current(cartId ?? 'none', normalizedCoupon),
    queryFn: ({ signal }) => createQuote(normalizedCoupon ? { couponCode: normalizedCoupon } : {}, signal),
    enabled: enabled && Boolean(cartId),
    placeholderData: keepPreviousData,
    retry: (failureCount, error) => {
      const apiError = error as Partial<ApiError>
      if (apiError.status && apiError.status < 500) return false
      return failureCount < 2
    },
  })
}

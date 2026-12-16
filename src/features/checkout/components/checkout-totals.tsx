import { formatEth } from '@/features/cart/lib/cart-lines'
import type { CheckoutTotals } from '../lib/checkout-lines'
import { formatDiscount } from '../lib/checkout-lines'

interface CheckoutTotalsListProps {
  totals: CheckoutTotals
  loading?: boolean
  compact?: boolean
}

function value(amount: string | undefined, loading?: boolean) {
  if (loading) return '...'
  return formatEth(amount)
}

export function CheckoutTotalsList({ totals, loading, compact }: CheckoutTotalsListProps) {
  return (
    <dl className={compact ? 'space-y-3 font-mono' : 'space-y-4 font-mono'}>
      <div className="flex items-center justify-between gap-4">
        <dt className="text-label-lg text-foreground">Subtotal</dt>
        <dd className="text-checkout-total text-foreground">{value(totals.subtotalEth, loading)}</dd>
      </div>
      <div className="flex items-center justify-between gap-4">
        <dt className="text-label-lg text-foreground">Desconto do lançamento</dt>
        <dd className="text-label-lg text-foreground">
          {loading ? '...' : formatDiscount(totals.discountEth)}
        </dd>
      </div>
      <div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-label-lg text-foreground">Taxa de rede</dt>
          <dd className="text-checkout-total text-foreground">
            {value(totals.networkFeeEth, loading)}
          </dd>
        </div>
        <p className="w-full text-center font-mono text-label-sm text-accent">Taxa estimada</p>
      </div>
      <div className="border-t border-primary" />
      <div className="flex items-center justify-between gap-4">
        <dt className="text-checkout-name font-bold text-foreground">Total</dt>
        <dd className="text-checkout-total font-bold text-accent">
          {value(totals.totalEth, loading)}
        </dd>
      </div>
    </dl>
  )
}

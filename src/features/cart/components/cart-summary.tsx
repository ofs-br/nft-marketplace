import { useState, type FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import type { Quote } from '@/shared/contracts/quote'
import { formatEth } from '../lib/cart-lines'

interface Props {
  quote?: Quote | null
  quoteLoading?: boolean
  quoteUpdating?: boolean
  couponError?: string | null
  onApplyCoupon: (code: string) => void
  onClearCoupon: () => void
  checkoutLabel?: string
}

export function CartSummary({ quote, quoteLoading, quoteUpdating, couponError, onApplyCoupon, onClearCoupon, checkoutLabel = 'Conectar e finalizar' }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const code = draft ?? quote?.coupon?.code ?? ''

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = code.trim()
    if (!trimmed) {
      setDraft('')
      onClearCoupon()
      return
    }
    onApplyCoupon(trimmed)
  }

  const discount = quote?.discountEth && quote.discountEth !== '0' ? `(-) ${quote.discountEth}` : '(-) 00.00'

  return (
    <aside className="bg-background lg:pt-1" aria-label="Resumo da carteira">
      <div className="border-b border-primary pb-3">
        <h2 className="font-mono text-title-md font-bold text-foreground">Resumo da carteira</h2>
      </div>

      <form className="mt-6 space-y-2" onSubmit={submit}>
        <label htmlFor="cart-coupon" className="block font-mono text-label-md font-bold text-foreground">
          Código promocional
        </label>
        <div className="flex h-control overflow-hidden rounded-sm border border-primary">
          <input
            id="cart-coupon"
            name="couponCode"
            value={code}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Digite o código promocional..."
            className="min-w-0 flex-1 bg-transparent px-3 font-mono text-helper text-foreground outline-none placeholder:text-muted-foreground"
            aria-invalid={Boolean(couponError)}
            aria-describedby={couponError ? 'cart-coupon-error' : undefined}
            autoComplete="off"
          />
          <Button type="submit" className="h-full rounded-none px-6 text-label-lg font-bold" disabled={quoteLoading || quoteUpdating}>
            Aplicar
          </Button>
        </div>
        {couponError ? (
          <p id="cart-coupon-error" role="alert" className="font-mono text-helper text-error">
            {couponError}
          </p>
        ) : null}
        {quote?.coupon?.code ? (
          <button type="button" className="font-mono text-helper text-text-muted underline underline-offset-2" onClick={() => { setDraft(''); onClearCoupon() }}>
            Remover cupom
          </button>
        ) : null}
      </form>

      <dl className="mt-8 space-y-4 font-mono">
        <div className="flex items-center justify-between gap-4 text-body-lg text-foreground">
          <dt>Subtotal</dt>
          <dd>{quoteLoading ? '...' : formatEth(quote?.subtotalEth)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 text-body-lg text-foreground">
          <dt>Desconto do lançamento</dt>
          <dd>{quoteLoading ? '...' : discount}</dd>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4 text-body-lg text-foreground">
            <dt>Taxa de rede</dt>
            <dd>{quoteLoading ? '...' : formatEth(quote?.networkFeeEth)}</dd>
          </div>
          <p className="text-right font-mono text-label-sm text-accent">Taxa estimada</p>
        </div>
        <div className="flex items-center justify-between gap-4 pt-2 text-title-md font-bold">
          <dt className="text-foreground">Total</dt>
          <dd className="text-accent">{quoteLoading ? '...' : formatEth(quote?.totalEth)}</dd>
        </div>
      </dl>

      {quoteUpdating ? (
        <p className="mt-4 block font-mono text-helper text-text-muted" aria-live="polite">
          Atualizando cotação...
        </p>
      ) : null}

      <div className="mt-6 space-y-4">
        <Button asChild className="h-control w-full rounded-sm text-label-lg font-bold">
          <Link to="/checkout">{checkoutLabel}</Link>
        </Button>
        <div className="text-center">
          <Link to="/" search={{ page: 1 }} hash="catalogo" className="font-mono text-label-lg text-accent underline-offset-4 hover:underline">
            Continuar explorando
          </Link>
        </div>
      </div>
    </aside>
  )
}

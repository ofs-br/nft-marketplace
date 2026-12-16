import { Link } from '@tanstack/react-router'
import { AlertTriangle, CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { nftImage } from '@/app/lib/nft-images'
import type { Order } from '@/shared/contracts/orders'
import { cn } from '@/shared/lib/utils'
import { truncateAddress } from '../lib/checkout-values'

export type CheckoutConfirmationVariant = 'pending' | 'confirmed' | 'refused' | 'error'

interface CheckoutConfirmationProps {
  variant: CheckoutConfirmationVariant
  order?: Order | null
  message?: string | null
  isVerifying?: boolean
  mode: 'desktop' | 'mobile'
  onRefresh?: () => void
  onRetry?: () => void
  onRetryPayment?: () => void
}

function OrderMeta({ order }: { order: Order }) {
  return (
    <dl className="space-y-1 font-mono text-checkout-meta text-text-secondary">
      <div className="flex justify-between gap-3">
        <dt>Pedido</dt>
        <dd className="text-foreground">{order.id}</dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt>Carteira</dt>
        <dd className="text-foreground">{truncateAddress(order.wallet.address)}</dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt>Rede</dt>
        <dd className="text-foreground">{order.wallet.network}</dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt>Total</dt>
        <dd className="font-bold text-accent">{order.totalEth} ETH</dd>
      </div>
    </dl>
  )
}

function OrderSnapshot({ order }: { order: Order }) {
  return (
    <ul className="space-y-3">
      {order.items.map((item) => (
        <li key={`${item.nftId}:${item.editionId}`} className="flex items-center gap-3">
          <img
            src={nftImage(item.nftId, item.imageUrl)}
            alt=""
            className="size-checkout-order-thumb shrink-0 object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-checkout-meta font-bold text-foreground">
              {item.name}
            </p>
            <p className="font-mono text-helper text-secondary">(x {item.quantity})</p>
          </div>
          <span className="shrink-0 font-mono text-checkout-meta font-bold text-accent">
            {item.lineTotalEth} ETH
          </span>
        </li>
      ))}
    </ul>
  )
}

export function CheckoutConfirmation({
  variant,
  order,
  message,
  isVerifying,
  mode,
  onRefresh,
  onRetry,
  onRetryPayment,
}: CheckoutConfirmationProps) {
  const mobile = mode === 'mobile'
  const role = variant === 'pending' ? 'status' : variant === 'confirmed' ? 'status' : 'alert'

  const heading =
    variant === 'pending'
      ? 'Processando pagamento'
      : variant === 'confirmed'
        ? 'Compra confirmada'
        : variant === 'refused'
          ? 'Pagamento recusado'
          : 'Não foi possível confirmar o pedido'

  const description =
    variant === 'pending'
      ? 'Estamos confirmando sua compra na rede simulada. Isso leva alguns segundos.'
      : variant === 'confirmed'
        ? 'Seus NFTs foram vinculados à carteira usada neste pedido.'
        : variant === 'refused'
          ? 'A rede simulada recusou a transação. Nenhum valor foi cobrado.'
          : (message ?? 'Tente novamente. Se o problema continuar, volte ao carrinho.')

  return (
    <section
      role={role}
      aria-labelledby={`checkout-confirmation-${variant}-${mode}`}
      className={cn(
        'rounded-checkout-wallet border bg-surface-card font-mono shadow-[var(--shadow-checkout-wallet)]',
        mobile ? 'w-full p-5' : 'p-5',
        variant === 'refused' || variant === 'error'
          ? 'border-error/60'
          : variant === 'confirmed'
            ? 'border-primary'
            : 'border-outline',
      )}
    >
      <div className="flex items-start gap-3">
        {variant === 'pending' ? (
          <Loader2 aria-hidden="true" className="mt-0.5 size-icon-xs shrink-0 animate-spin text-accent" />
        ) : variant === 'confirmed' ? (
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-icon-xs shrink-0 text-success" />
        ) : variant === 'refused' ? (
          <XCircle aria-hidden="true" className="mt-0.5 size-icon-xs shrink-0 text-error" />
        ) : (
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-icon-xs shrink-0 text-error" />
        )}
        <div className="min-w-0 flex-1">
          <h2
            id={`checkout-confirmation-${variant}-${mode}`}
            className="text-checkout-heading font-bold text-foreground"
          >
            {heading}
          </h2>
          <p className="mt-2 text-checkout-meta leading-relaxed text-text-secondary">
            {description}
          </p>
        </div>
      </div>

      {order ? (
        <div className="mt-4 space-y-4">
          {variant === 'confirmed' ? <OrderSnapshot order={order} /> : null}
          <OrderMeta order={order} />
          {variant === 'confirmed' && order.txRef ? (
            <p className="break-all text-helper text-text-muted">
              Transação: <span className="text-foreground">{order.txRef}</span>
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5 flex flex-col gap-3">
        {variant === 'pending' ? (
          <>
            <p aria-live="polite" className="text-helper text-text-muted">
              {isVerifying ? 'Verificando status do pedido...' : 'Você pode atualizar a página; retomaremos este pedido.'}
            </p>
            <Button type="button" variant="outline" onClick={onRefresh} disabled={isVerifying}>
              Atualizar status
            </Button>
          </>
        ) : null}

        {variant === 'confirmed' ? (
          <div className="flex flex-col gap-3">
            <Button asChild>
              <Link to="/" search={{ page: 1 }} hash="catalogo">
                Continuar explorando
              </Link>
            </Button>
            <Link
              to="/cart"
              className="text-center text-label-lg text-accent underline-offset-4 hover:underline"
            >
              Ver carrinho
            </Link>
          </div>
        ) : null}

        {variant === 'refused' ? (
          <div className="flex flex-col gap-3">
            <Button type="button" onClick={onRetryPayment}>
              Tentar novamente
            </Button>
            <Link
              to="/cart"
              className="text-center text-label-lg text-accent underline-offset-4 hover:underline"
            >
              Voltar ao carrinho
            </Link>
          </div>
        ) : null}

        {variant === 'error' ? (
          <div className="flex flex-col gap-3">
            <Button type="button" onClick={onRetry}>
              Tentar novamente
            </Button>
            <Link
              to="/cart"
              className="text-center text-label-lg text-accent underline-offset-4 hover:underline"
            >
              Voltar ao carrinho
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  )
}

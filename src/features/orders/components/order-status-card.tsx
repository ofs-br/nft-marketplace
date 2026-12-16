import { Link } from '@tanstack/react-router'
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Order } from '@/shared/contracts/orders'
import { formatOrderDate, walletShort } from '../lib/order-format'

interface PendingOrderCardProps {
  order: Order
  isFetching: boolean
  onRefresh: () => void
}

export function PendingOrderCard({ order, isFetching, onRefresh }: PendingOrderCardProps) {
  return (
    <section
      aria-labelledby="order-pending-title"
      aria-live="polite"
      className="w-full max-w-container-order-receipt overflow-hidden rounded-control bg-surface-card shadow-checkout-wallet"
    >
      <div className="flex min-h-order-receipt-header flex-col items-center justify-center gap-gutter-md px-gutter-xl py-gutter-lg text-center">
        <Loader2 aria-hidden="true" className="size-order-receipt-icon animate-spin text-primary motion-reduce:animate-none" />
        <h1 id="order-pending-title" className="font-mono text-body-lg font-bold text-text-secondary">
          Processando pagamento
        </h1>
        <p className="font-mono text-body-sm text-text-secondary">
          Pedido {order.id} · {walletShort(order.wallet.address)} · {formatOrderDate(order.createdAt)}
        </p>
      </div>
      <div className="h-hairline w-full bg-primary" />
      <div className="flex flex-col gap-gutter-lg p-gutter-xl">
        <p className="text-center font-mono text-body-md text-text-secondary">
          Seu pedido está sendo confirmado. Você pode atualizar esta página ou verificar o status novamente — retomaremos onde parou.
        </p>
        <Button
          type="button"
          onClick={onRefresh}
          disabled={isFetching}
          className="h-control w-full rounded-control bg-primary font-mono text-label-lg font-bold text-primary-foreground hover:bg-accent"
        >
          <RefreshCw aria-hidden="true" />
          Atualizar status
        </Button>
      </div>
      <div className="h-order-receipt-bar w-full bg-primary" />
    </section>
  )
}

interface RefusedOrderCardProps {
  order: Order
  onRetry: () => void
}

export function RefusedOrderCard({ order, onRetry }: RefusedOrderCardProps) {
  return (
    <section
      aria-labelledby="order-refused-title"
      aria-live="polite"
      className="w-full max-w-container-order-receipt overflow-hidden rounded-control bg-surface-card shadow-checkout-wallet"
    >
      <div className="flex min-h-order-receipt-header flex-col items-center justify-center gap-gutter-md px-gutter-xl py-gutter-lg text-center">
        <AlertCircle aria-hidden="true" className="size-order-receipt-icon text-error" />
        <h1 id="order-refused-title" className="font-mono text-body-lg font-bold text-text-secondary">
          Pagamento recusado
        </h1>
        <p className="font-mono text-body-sm text-text-secondary">
          Pedido {order.id} · {walletShort(order.wallet.address)} · {formatOrderDate(order.createdAt)}
        </p>
      </div>
      <div className="h-hairline w-full bg-primary" />
      <div className="flex flex-col gap-gutter-lg p-gutter-xl">
        <p className="text-center font-mono text-body-md text-text-secondary">
          Não foi possível concluir a compra. Nenhum NFT foi transferido. Revise seus dados e tente novamente.
        </p>
        <div className="flex flex-wrap justify-center gap-gutter-md">
          <Button
            type="button"
            onClick={onRetry}
            className="h-control w-fit rounded-control bg-primary px-gutter-lg font-mono text-label-lg font-bold text-primary-foreground hover:bg-accent"
          >
            Tentar novamente
          </Button>
          <Button asChild variant="outline" className="h-control w-fit rounded-control px-gutter-lg font-mono text-label-lg font-bold">
            <Link to="/cart">Voltar ao carrinho</Link>
          </Button>
        </div>
      </div>
      <div className="h-order-receipt-bar w-full bg-primary" />
    </section>
  )
}

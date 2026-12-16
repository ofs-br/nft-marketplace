import type { Order } from '@/shared/contracts/orders'
import { cn } from '@/shared/lib/utils'
import { formatDiscount, linesFromOrder } from '@/features/checkout/lib/checkout-lines'
import {
  etherscanTxUrl,
  formatOrderDate,
  formatTransactionId,
  walletShort,
} from '../lib/order-format'
import { OrderLineItem } from './order-line-item'

interface OrderReceiptProps {
  order: Order
  onClose: () => void
}

function ReceiptMeta({
  label,
  value,
  labelBold = false,
  className,
}: {
  label: string
  value: string
  labelBold?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-gutter-sm', className)}>
      <span
        className={cn(
          'font-mono text-body-sm text-text-secondary',
          labelBold ? 'font-bold' : 'font-normal',
        )}
      >
        {label}
      </span>
      <span className="break-words font-mono text-body-md font-normal text-foreground" title={value}>
        {value}
      </span>
    </div>
  )
}

export function OrderReceipt({ order, onClose }: OrderReceiptProps) {
  const lines = linesFromOrder(order.items)
  const txRef = order.txRef
  const transactionId = formatTransactionId(order.id, txRef)
  const date = formatOrderDate(order.updatedAt ?? order.createdAt)
  const orderDate = order.updatedAt ?? order.createdAt

  return (
    <section
      aria-labelledby="order-receipt-title"
      aria-live="polite"
      className="w-full max-w-container-order-receipt overflow-hidden rounded-control bg-surface-card shadow-checkout-wallet"
    >
      <div className="relative flex h-order-receipt-header shrink-0 flex-col items-center justify-center gap-gutter-md overflow-hidden px-gutter-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar recibo"
          className="absolute right-gutter-md top-gutter-md flex size-icon-md items-center justify-center rounded-full font-mono text-label-lg text-foreground transition-colors duration-state-change hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span aria-hidden="true">×</span>
        </button>
        <svg
          viewBox="0 0 80 80"
          aria-hidden="true"
          className="size-order-receipt-icon shrink-0 text-primary"
          fill="currentColor"
        >
          <g transform="translate(7.418 0)">
            <path d="M.755 9.544c.604 .23 1.282-.073 1.512-.679l.393-1.031h2.773l.388 1.028c.177 .469 .623 .759 1.096 .759 .138 0 .278-.025 .414-.076 .605-.229 .911-.905 .683-1.51l-2.708-7.175c-.004-.01-.008-.021-.012-.031-.207-.504-.693-.829-1.237-.829 0 0 0 0-.001 0-.544 0-1.03 .326-1.236 .83-.004 .009-.007 .018-.011 .027l-2.732 7.174c-.23 .605 .073 1.282 .678 1.513zM4.548 5.49h-.995l.5-1.312 .495 1.312z" transform="translate(28.525 16.388)" />
            <path d="M1.172 9.62c.647 0 1.172-.524 1.172-1.171v-3.504l2.775 4.018c.333 .482 .894 .687 1.429 .52 .544-.17 .895-.672 .895-1.291l-.068-7.031c-.006-.644-.53-1.161-1.172-1.161-.004 0-.008 0-.011 0-.648 .006-1.167 .536-1.161 1.183l.035 3.579-2.93-4.242c-.291-.422-.823-.606-1.313-.453-.489 .152-.823 .606-.823 1.118v7.263c0 .648 .525 1.172 1.172 1.172z" transform="translate(37.74 16.388)" />
            <path d="M1.172 9.62c.647 0 1.172-.524 1.172-1.172v-1.266l2.187 2.11c.227 .219 .521 .328 .814 .328 .307 0 .613-.12 .843-.358 .449-.465 .436-1.207-.03-1.657l-3.044-2.937 2.765-2.542c.477-.438 .508-1.179 .07-1.655-.438-.477-1.179-.508-1.656-.07l-1.949 1.792v-1.021c0-.647-.525-1.172-1.172-1.172-.647 0-1.172 .525-1.172 1.172v7.276c0 .648 .525 1.172 1.172 1.172z" transform="translate(46.658 16.388)" />
            <path d="M1.172 9.62c.647 0 1.172-.524 1.172-1.172v-2.591h2.692v2.591c0 .648 .524 1.172 1.171 1.172 .648 0 1.172-.524 1.172-1.172v-7.276c0-.647-.524-1.172-1.172-1.172-.647 0-1.171 .525-1.171 1.172v2.341h-2.692v-2.341c0-.647-.525-1.172-1.172-1.172-.647 0-1.172 .525-1.172 1.172v7.276c0 .648 .525 1.172 1.172 1.172z" transform="translate(19.818 16.388)" />
            <path d="M.191 1.813l2.133 3.266-.009 3.367c-.001 .647 .522 1.173 1.169 1.174h.003c.646 0 1.171-.522 1.172-1.168l.008-3.371 2.117-3.251c.353-.543 .199-1.269-.343-1.622-.542-.353-1.269-.199-1.622 .343l-1.324 2.035-1.342-2.055c-.354-.542-1.08-.694-1.622-.34-.542 .354-.694 1.08-.34 1.622z" transform="translate(18.042 29.827)" />
            <path d="M0 6.179c0 1.193 .566 2.16 1.683 2.873 .588 .376 1.251 .567 1.97 .568h.006c.617 0 1.198-.134 1.725-.4 1.3-.655 2.016-1.736 2.016-3.046v-5.002c0-.647-.524-1.172-1.172-1.172-.647 0-1.172 .525-1.172 1.172v5.002c0 .305-.088 .631-.726 .953-.2 .101-.42 .15-.671 .15-.001 0-.002 0-.002 0-.27-.001-.503-.066-.712-.2-.555-.354-.601-.627-.601-.898v-5.007c0-.647-.525-1.172-1.172-1.172-.647 0-1.172 .525-1.172 1.172v5.007z" transform="translate(36.309 29.827)" />
            <path d="M1.172 2.344h.829v6.104c0 .648 .525 1.172 1.172 1.172 .647 0 1.172-.524 1.172-1.172v-6.104h.845c.648 0 1.172-.525 1.172-1.172 0-.647-.524-1.172-1.172-1.172h-4.018c-.647 0-1.172 .525-1.172 1.172 0 .647 .525 1.172 1.172 1.172z" transform="translate(12.173 16.388)" />
            <path d="M4.81 0c-2.652 0-4.81 2.158-4.81 4.81 0 2.652 2.158 4.81 4.81 4.81 2.653 0 4.81-2.158 4.81-4.81 0-2.652-2.158-4.81-4.81-4.81zM4.81 7.277c-1.36 0-2.466-1.107-2.466-2.467 0-1.36 1.106-2.466 2.466-2.466 1.36 0 2.467 1.106 2.467 2.466 0 1.36-1.107 2.467-2.467 2.467z" transform="translate(25.402 29.827)" />
            <path d="M63.379 28.073l-3.45-3.593v-15.016c0-2.089-1.7-3.789-3.789-3.789h-14.265c-.003-.004-.006-.008-.01-.012l-2.773-2.888c-1.718-1.79-4.03-2.775-6.51-2.775-2.48 0-4.792 .985-6.51 2.775l-2.784 2.9h-14.264c-2.089 0-3.789 1.7-3.789 3.789v15.016l-3.45 3.593c-1.151 1.199-1.785 2.775-1.785 4.437v43.701c0 2.089 1.7 3.789 3.789 3.789h57.586c2.089 0 3.789-1.7 3.789-3.789v-43.701c0-1.662-.634-3.238-1.785-4.437zM61.688 29.697c.73 .76 1.132 1.759 1.132 2.813v2.658l-2.891 3.012v-10.316l1.759 1.833zM27.763 4.398c1.271-1.325 2.983-2.054 4.819-2.054 1.836 0 3.548 .729 4.819 2.054l1.226 1.277h-12.09zM9.024 8.019h47.116c.797 0 1.445 .648 1.445 1.445v31.157l-12.439 12.957-6.054-6.306c-1.718-1.789-4.03-2.775-6.51-2.775-2.48 0-4.792 .986-6.51 2.775l-6.054 6.306-12.439-12.957v-31.157c0-.797 .648-1.445 1.445-1.445zM18.394 55.271l-16.05 16.718v-33.437zM2.344 32.51c0-1.054 .402-2.053 1.132-2.813l1.759-1.833v10.315l-2.891-3.011v-2.658zM61.375 77.656h-57.585c-.798 0-1.446-.648-1.446-1.445v-.838l25.419-26.478c1.272-1.324 2.983-2.054 4.819-2.054 1.836 0 3.548 .73 4.82 2.054l9.412 9.805c.448 .467 1.19 .481 1.657 .033 .466-.448 .482-1.19 .033-1.656l-1.733-1.806 16.049-16.719v33.437l-10.547-10.986c-.448-.467-1.19-.482-1.656-.034-.467 .448-.482 1.19-.034 1.657l12.237 12.747v.837c0 .798-.648 1.446-1.445 1.446z" />
          </g>
        </svg>
        <h1 id="order-receipt-title" className="text-center font-mono text-body-lg font-bold text-text-secondary">
          Seus NFTs agora estão na sua carteira
        </h1>
      </div>

      <div className="h-hairline w-full bg-primary" />

      <div className="flex flex-col gap-gutter-xl p-gutter-xl">
        <div className="grid w-full grid-cols-2 gap-x-gutter-lg gap-y-gutter-lg sm:flex sm:flex-nowrap sm:items-stretch">
          <ReceiptMeta label="ID da transação" value={transactionId} labelBold className="min-w-0 sm:flex-1" />
          <div className="hidden w-hairline shrink-0 self-stretch bg-primary sm:block" aria-hidden="true" />
          <ReceiptMeta label="Data" value={date} className="min-w-0 sm:flex-1" />
          <div className="hidden w-hairline shrink-0 self-stretch bg-primary sm:block" aria-hidden="true" />
          <ReceiptMeta label="Total" value={`${order.totalEth} ETH`} className="min-w-0 sm:flex-1" />
          <div className="hidden w-hairline shrink-0 self-stretch bg-primary sm:block" aria-hidden="true" />
          <ReceiptMeta label="Carteira" value={walletShort(order.wallet.address)} labelBold className="min-w-0 sm:flex-1" />
        </div>

        <ul className="flex w-full flex-col gap-gutter-md" aria-label="NFTs comprados">
          {lines.map((line) => (
            <OrderLineItem key={line.id} line={line} />
          ))}
        </ul>

        <div className="flex w-full flex-col gap-gutter-sm font-mono text-body-md">
          <div className="flex w-full items-center justify-between gap-gutter-md">
            <span className="text-text-secondary">Subtotal</span>
            <span className="text-foreground">{order.subtotalEth} ETH</span>
          </div>
          <div className="flex w-full items-center justify-between gap-gutter-md">
            <span className="text-text-secondary">Desconto do lançamento</span>
            <span className="text-foreground">{formatDiscount(order.discountEth)}</span>
          </div>
          <div className="flex w-full items-center justify-between gap-gutter-md">
            <span className="text-text-secondary">Taxa de rede</span>
            <span className="text-foreground">{order.networkFeeEth} ETH</span>
          </div>
          <p className="text-center text-body-sm text-accent">Taxa estimada</p>
          <div className="w-full border-t border-primary" />
          <div className="flex w-full items-center justify-between gap-gutter-md text-body-lg font-bold">
            <span className="text-foreground">Total</span>
            <span className="text-accent">{order.totalEth} ETH</span>
          </div>
        </div>

        <p className="font-mono text-body-sm leading-relaxed text-text-secondary">
          Transação confirmada na {order.wallet.network}. A propriedade foi transferida para sua carteira conectada (
          {walletShort(order.wallet.address)}) e registrada na rede.
        </p>

        <div className="flex w-full items-center gap-gutter-sm sm:gap-gutter-md">
          {txRef ? (
            <a
              href={etherscanTxUrl(txRef)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-control min-w-0 flex-1 items-center justify-center rounded-control bg-primary px-gutter-sm py-gutter-md text-center font-mono text-label-lg font-bold text-primary-foreground transition-colors duration-state-change hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:h-control sm:min-h-0 sm:flex-none sm:px-gutter-lg sm:py-0"
            >
              Ver no Etherscan
            </a>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-control min-w-0 flex-1 items-center justify-center rounded-control border border-outline-variant px-gutter-sm py-gutter-md text-center font-mono text-label-lg font-bold text-foreground transition-colors duration-state-change hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:h-control sm:min-h-0 sm:flex-none sm:px-gutter-lg sm:py-0"
          >
            Continuar explorando
          </button>
        </div>
        <span className="sr-only">Pedido confirmado em {orderDate}</span>
      </div>

      <div className="h-order-receipt-bar w-full bg-primary" />
    </section>
  )
}

import { nftImage } from '@/app/lib/nft-images'
import type { CheckoutLine } from '@/features/checkout/lib/checkout-lines'
import { cn } from '@/shared/lib/utils'

interface OrderLineItemProps {
  line: CheckoutLine
}

export function OrderLineItem({ line }: OrderLineItemProps) {
  return (
    <li className="flex w-full shrink-0 flex-wrap items-center gap-gutter-md">
      <img
        src={nftImage(line.nftId, line.imageUrl)}
        alt=""
        className="size-order-receipt-thumb shrink-0 rounded-control object-cover"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
        <span className="truncate font-mono text-body-md font-bold text-foreground" title={line.name}>
          {line.name}
        </span>
        <span className="font-mono text-body-sm text-text-secondary">
          ID do token: {line.tokenLabel}
        </span>
      </div>
      <div className="flex w-full items-center justify-end gap-gutter-md sm:w-auto">
        <span className="shrink-0 font-mono text-body-sm text-text-secondary" aria-label={`Quantidade: ${line.quantity}`}>
          (x {line.quantity})
        </span>
        <span className={cn('shrink-0 font-mono text-body-md font-bold text-accent')}>
          {line.lineTotalEth} ETH
        </span>
      </div>
    </li>
  )
}

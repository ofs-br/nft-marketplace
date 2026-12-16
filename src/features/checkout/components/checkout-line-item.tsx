import { nftImage } from '@/app/lib/nft-images'
import type { CheckoutLine } from '../lib/checkout-lines'

export function CheckoutLineItem({ line }: { line: CheckoutLine }) {
  return (
    <li className="flex items-center gap-4 bg-card py-1 pr-4">
      <img
        src={nftImage(line.nftId, line.imageUrl)}
        alt=""
        className="size-cart-thumb shrink-0 object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate font-mono text-checkout-name font-bold text-foreground">
          {line.name}
        </p>
        <p className="font-mono text-checkout-meta text-secondary">
          ID do token: {line.tokenLabel}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <span className="font-mono text-checkout-meta text-text-secondary">
          (x {line.quantity})
        </span>
        <span className="font-mono text-checkout-total font-bold text-accent">
          {line.lineTotalEth ? `${line.lineTotalEth} ETH` : '—'}
        </span>
      </div>
    </li>
  )
}

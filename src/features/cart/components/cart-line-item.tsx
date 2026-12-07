import { Minus, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { nftImage } from '@/app/lib/nft-images'
import { cn } from '@/shared/lib/utils'
import { canIncreaseCartLine, formatEth, type CartLineViewModel } from '../lib/cart-lines'

interface Props {
  line: CartLineViewModel
  busy?: boolean
  onDecrease: () => void
  onIncrease: () => void
  onRemove: () => void
}

export function CartLineItem({ line, busy, onDecrease, onIncrease, onRemove }: Props) {
  const canIncrease = canIncreaseCartLine(line)
  return (
    <article className="border-b border-outline-variant py-4 last:border-b-0 lg:grid lg:grid-cols-[minmax(0,1fr)_var(--spacing-cart-col-price)_var(--spacing-cart-col-qty)_var(--spacing-cart-col-total)_var(--spacing-cart-col-remove)] lg:items-center lg:gap-6">
      <div className="flex min-w-0 items-center gap-4">
        <img
          src={nftImage(line.nftId, line.imageUrl)}
          alt={`Obra ${line.name}`}
          className="h-cart-thumb w-cart-thumb shrink-0 rounded-sm object-cover"
          loading="lazy"
        />
        <div className="min-w-0">
          <p className="truncate font-mono text-body-lg font-bold text-foreground">{line.name}</p>
          <p className="mt-1 font-mono text-label-md text-text-muted">ID do token: {line.tokenLabel}</p>
          <p className="mt-1 font-mono text-label-md text-text-secondary lg:hidden">Edição: {line.editionLabel}</p>
          <p className="mt-2 font-mono text-body-lg font-bold text-accent lg:hidden">{formatEth(line.unitPriceEth)}</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="ml-auto h-control-xs w-control-xs shrink-0 text-secondary hover:bg-surface-raised hover:text-accent lg:hidden"
          aria-label={`Remover ${line.name} do carrinho`}
          onClick={onRemove}
          disabled={busy}
        >
          <Trash2 className="h-icon-xs w-icon-xs" aria-hidden="true" />
        </Button>
      </div>

      <p className="hidden font-mono text-body-lg font-bold text-text-secondary lg:block">{formatEth(line.unitPriceEth)}</p>

      <div className="mt-4 flex items-center justify-between gap-4 lg:mt-0 lg:justify-start">
        <div className="flex items-center gap-3" role="group" aria-label={`Quantidade de ${line.name}`}>
          <Button
            type="button"
            aria-label={`Diminuir quantidade de ${line.name}`}
            className={cn('h-detail-stepper-height w-detail-stepper rounded-full bg-primary p-0 text-primary-foreground hover:bg-accent active:bg-accent-active')}
            disabled={busy || line.quantity <= 1}
            onClick={onDecrease}
          >
            <Minus className="h-icon-xs w-icon-xs" aria-hidden="true" />
          </Button>
          <output aria-live="polite" className="min-w-icon-lg text-center font-mono text-title-lg font-medium text-foreground tabular-nums">
            {line.quantity}
          </output>
          <Button
            type="button"
            aria-label={`Aumentar quantidade de ${line.name}`}
            className={cn('h-detail-stepper-height w-detail-stepper rounded-full bg-primary p-0 text-primary-foreground hover:bg-accent active:bg-accent-active')}
            disabled={busy || !canIncrease}
            onClick={onIncrease}
          >
            <Plus className="h-icon-xs w-icon-xs" aria-hidden="true" />
          </Button>
        </div>
        <p className="font-mono text-body-lg font-bold text-accent lg:hidden">{formatEth(line.lineTotalEth ?? line.unitPriceEth)}</p>
      </div>

      <p className="hidden font-mono text-body-lg font-bold text-accent lg:block">{formatEth(line.lineTotalEth ?? line.unitPriceEth)}</p>

      <div className="hidden justify-end lg:flex">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-control-xs w-control-xs text-secondary hover:bg-surface-raised hover:text-accent"
          aria-label={`Remover ${line.name} do carrinho`}
          onClick={onRemove}
          disabled={busy}
        >
          <Trash2 className="h-icon-xs w-icon-xs" aria-hidden="true" />
        </Button>
      </div>
    </article>
  )
}

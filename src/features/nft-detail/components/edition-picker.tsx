import type { NftEdition } from '@/shared/contracts/catalog'
import { cn } from '@/shared/lib/utils'

interface EditionPickerProps {
  nftId: string
  editions: NftEdition[]
  selectedEdition?: NftEdition
  variant?: 'desktop' | 'mobile'
  onSelect: (editionId: string) => void
}

/**
 * Native radio inputs keep the edition chips keyboard-operable and announce
 * the selected edition. Sold-out editions stay visible but disabled so buyers
 * can see what exists without being able to submit them.
 */
export function EditionPicker({
  nftId,
  editions,
  selectedEdition,
  variant = 'desktop',
  onSelect,
}: EditionPickerProps) {
  if (!editions.length) {
    return (
      <p role="status" className="font-mono text-body-md text-text-muted">
        Nenhuma edição disponível para compra.
      </p>
    )
  }

  return (
    <fieldset>
      <legend className="font-mono text-label-lg font-bold text-foreground">Edição:</legend>
      <div className={cn('flex flex-wrap gap-2', variant === 'mobile' ? 'mt-2' : 'mt-3')}>
        {editions.map((edition) => {
          const soldOut = edition.availableQty <= 0
          const checked = selectedEdition?.id === edition.id
          const inputId = `${variant}-edition-${nftId}-${edition.id}`

          return (
            <label
              key={edition.id}
              htmlFor={inputId}
              className={cn(
                'inline-flex h-detail-chip-height cursor-pointer items-center rounded-full border px-3 font-mono text-body-md transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary',
                checked
                  ? 'border-primary bg-primary/15 text-accent'
                  : 'border-outline text-text-secondary hover:border-primary hover:text-foreground',
                soldOut && 'cursor-not-allowed opacity-50',
              )}
            >
              <input
                id={inputId}
                type="radio"
                name={`${variant}-edition-${nftId}`}
                value={edition.id}
                checked={checked}
                disabled={soldOut}
                onChange={() => onSelect(edition.id)}
                className="sr-only"
              />
              {edition.label}
            </label>
          )
        })}
      </div>
      <p className="mt-2 font-mono text-label-md text-text-muted">
        {selectedEdition && selectedEdition.availableQty > 0
          ? `${selectedEdition.availableQty} disponíveis • até ${selectedEdition.maxPerOrder} por pedido`
          : 'Edição esgotada'}
      </p>
    </fieldset>
  )
}

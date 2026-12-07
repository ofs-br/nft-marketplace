import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/shared/lib/utils'

interface QuantityStepperProps {
  quantity: number
  maxQuantity: number
  disabled?: boolean
  variant?: 'desktop' | 'mobile'
  onDecrease: () => void
  onIncrease: () => void
}

/**
 * Integer-only quantity control. Both buttons disable at the edition limits,
 * so a sold-out edition (maxQuantity 0) cannot start an invalid cart request.
 */
export function QuantityStepper({
  quantity,
  maxQuantity,
  disabled = false,
  variant = 'desktop',
  onDecrease,
  onIncrease,
}: QuantityStepperProps) {
  const isMobile = variant === 'mobile'
  const iconClassName = isMobile
    ? 'h-icon-2xs w-icon-2xs'
    : 'h-icon-xs w-icon-xs'
  const buttonClassName = cn(
    'rounded-full bg-primary p-0 text-primary-foreground hover:bg-accent active:bg-accent-active',
    isMobile
      ? 'h-detail-mobile-stepper-height w-detail-mobile-stepper'
      : 'h-detail-stepper-height w-detail-stepper',
  )

  return (
    <div
      role="group"
      aria-label="Quantidade"
      className={cn('flex items-center', isMobile ? 'gap-3' : 'gap-4')}
    >
      <Button
        type="button"
        aria-label="Diminuir quantidade"
        className={buttonClassName}
        disabled={disabled || quantity <= 1}
        onClick={onDecrease}
      >
        <Minus className={iconClassName} strokeWidth={2} aria-hidden="true" />
      </Button>
      <output
        aria-live="polite"
        aria-label="Quantidade selecionada"
        className={cn(
          'text-center font-mono font-medium text-foreground tabular-nums',
          isMobile ? 'min-w-icon-sm text-title-md' : 'min-w-icon-lg text-title-lg',
        )}
      >
        {quantity}
      </output>
      <Button
        type="button"
        aria-label="Aumentar quantidade"
        className={buttonClassName}
        disabled={disabled || quantity >= maxQuantity}
        onClick={onIncrease}
      >
        <Plus className={iconClassName} strokeWidth={2} aria-hidden="true" />
      </Button>
    </div>
  )
}

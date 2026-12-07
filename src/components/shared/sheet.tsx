import type { ReactNode } from 'react'
import { Dialog, DialogClose, DialogContent, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useFocusRestore } from './use-focus-restore'
import { cn } from '@/shared/lib/utils'

export interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Visible heading inside the sheet. */
  title: string
  /**
   * Accessible name of the dialog. Defaults to `title`; pass a more specific
   * label when the visible heading is intentionally shorter.
   */
  label?: string
  description?: string
  closeLabel?: string
  /**
   * Explicit id for the dialog surface, so triggers can keep pointing at it
   * with `aria-controls` after the sheet moves into a portal.
   */
  contentId?: string
  children?: ReactNode
  footer?: ReactNode
  className?: string
}

const sheetContentClassName =
  'top-auto bottom-0 left-0 w-full max-w-none translate-x-0 translate-y-0 gap-5 rounded-t-4xl border-0 bg-card px-6 pb-8 pt-5 shadow-2xl'

/**
 * Bottom-sheet drawer built on the shared Radix dialog, so it inherits the
 * focus trap, scroll lock, Escape handling and focus restore of the design
 * system instead of reimplementing them.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  label,
  description,
  closeLabel = 'Fechar',
  contentId,
  children,
  footer,
  className,
}: SheetProps) {
  useFocusRestore(open)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        {...(contentId ? { id: contentId } : {})}
        aria-label={label ?? title}
        showCloseButton={false}
        overlayClassName="bg-surface-deep/55"
        className={cn(sheetContentClassName, 'max-h-sheet overflow-y-auto', className)}
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-title-md leading-none font-semibold text-foreground">
            {title}
          </h2>
          <DialogClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="shrink-0 text-text-secondary"
            >
              {closeLabel}
            </Button>
          </DialogClose>
        </div>
        {description ? <DialogDescription>{description}</DialogDescription> : null}
        <div>{children}</div>
        {footer}
      </DialogContent>
    </Dialog>
  )
}

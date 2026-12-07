import type { ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Sheet } from './sheet'
import { useFocusRestore } from './use-focus-restore'
import { cn } from '@/shared/lib/utils'

export interface ConfirmActionProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  /** Renders the confirm button with the destructive palette. */
  destructive?: boolean
  /** Extra content between the description and the actions. */
  children?: ReactNode
  confirmClassName?: string
  busy?: boolean
  onConfirm: () => void
}

const destructiveConfirmClassName =
  'bg-destructive text-destructive-foreground hover:bg-destructive active:bg-destructive'

function actionLabels(confirmLabel?: string, cancelLabel?: string) {
  return {
    confirm: confirmLabel ?? 'Confirmar',
    cancel: cancelLabel ?? 'Cancelar',
  }
}

function ConfirmActions({
  confirmLabel,
  cancelLabel,
  destructive,
  confirmClassName,
  busy,
  onConfirm,
  onOpenChange,
}: Omit<ConfirmActionProps, 'open' | 'title' | 'description' | 'children'>) {
  const labels = actionLabels(confirmLabel, cancelLabel)
  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={() => onOpenChange(false)}
      >
        {labels.cancel}
      </Button>
      <Button
        type="button"
        disabled={busy}
        className={cn(destructive ? destructiveConfirmClassName : undefined, confirmClassName)}
        onClick={onConfirm}
      >
        {labels.confirm}
      </Button>
    </>
  )
}

/**
 * Centered confirmation dialog. `role="alertdialog"` plus the Radix focus trap
 * keeps keyboard users inside the prompt, and focus returns to the trigger
 * when it closes.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive,
  children,
  confirmClassName,
  busy,
  onConfirm,
}: ConfirmActionProps) {
  useFocusRestore(open)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent role="alertdialog" className="max-w-auth gap-5">
        <DialogTitle>{title}</DialogTitle>
        {description ? <DialogDescription>{description}</DialogDescription> : null}
        {children}
        <DialogFooter>
          <ConfirmActions
            confirmLabel={confirmLabel}
            cancelLabel={cancelLabel}
            destructive={destructive}
            confirmClassName={confirmClassName}
            busy={busy}
            onConfirm={onConfirm}
            onOpenChange={onOpenChange}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Same confirmation flow as `ConfirmDialog`, rendered as a bottom drawer. */
export function ConfirmSheet({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive,
  children,
  confirmClassName,
  busy,
  onConfirm,
}: ConfirmActionProps) {
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      className="gap-5"
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <ConfirmActions
            confirmLabel={confirmLabel}
            cancelLabel={cancelLabel}
            destructive={destructive}
            confirmClassName={confirmClassName}
            busy={busy}
            onConfirm={onConfirm}
            onOpenChange={onOpenChange}
          />
        </div>
      }
    >
      {children}
    </Sheet>
  )
}

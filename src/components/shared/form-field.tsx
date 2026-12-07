import { useId, type ReactNode } from 'react'
import { Label } from '@/components/ui/label'
import { cn } from '@/shared/lib/utils'

export interface FormFieldControlProps {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
  required?: boolean
}

export interface FormFieldProps {
  label: string
  hint?: string
  error?: string
  required?: boolean
  htmlFor?: string
  className?: string
  labelClassName?: string
  children: (control: FormFieldControlProps) => ReactNode
}

/**
 * Framework-agnostic form field: wires label, hint and error to the control
 * through `htmlFor`, `aria-describedby` and `aria-invalid`. React Hook Form
 * screens keep using `src/components/ui/form.tsx`; this one covers plain
 * controlled fields (checkout, profile, wallets).
 */
export function FormField({
  label,
  hint,
  error,
  required,
  htmlFor,
  className,
  labelClassName,
  children,
}: FormFieldProps) {
  const generatedId = useId()
  const id = htmlFor ?? generatedId
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy =
    [hint && !error ? hintId : null, error ? errorId : null]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <div className={cn('grid gap-2', className)}>
      <Label htmlFor={id} className={cn(error ? 'text-error' : undefined, labelClassName)}>
        {label}
        {required ? (
          <span aria-hidden="true" className="text-error">
            *
          </span>
        ) : null}
      </Label>
      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': Boolean(error),
        required,
      })}
      {hint && !error ? (
        <p id={hintId} className="text-body-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-body-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { cn } from '@/shared/lib/utils'

interface ErrorStateProps {
  title: string
  description?: string
  retryLabel?: string
  onRetry?: () => void
  className?: string
}

/**
 * Shared failure state. `role="alert"` makes the failure immediately
 * announceable, and the retry action is a real button so keyboard users can
 * recover without leaving the page.
 */
export function ErrorState({
  title,
  description,
  retryLabel = 'Tentar novamente',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn('border border-outline-variant bg-card p-8 text-center', className)}
    >
      <Text variant="title-md">{title}</Text>
      {description ? (
        <Text variant="body-md" tone="secondary" className="mt-2 block">
          {description}
        </Text>
      ) : null}
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </div>
  )
}

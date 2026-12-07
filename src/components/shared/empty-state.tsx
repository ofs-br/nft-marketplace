import type { ReactNode } from 'react'
import { Text } from '@/components/ui/text'
import { cn } from '@/shared/lib/utils'

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

/**
 * Shared "nothing to show" state. Uses `role="status"` so an empty result set
 * is announced politely instead of silently replacing the previous content.
 */
export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn('border border-outline-variant bg-card p-8 text-center', className)}
    >
      <Text variant="title-md">{title}</Text>
      {description ? (
        <Text variant="body-md" tone="secondary" className="mt-2 block">
          {description}
        </Text>
      ) : null}
      {action}
    </div>
  )
}

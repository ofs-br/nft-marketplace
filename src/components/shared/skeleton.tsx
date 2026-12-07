import type { HTMLAttributes } from 'react'
import { cn } from '@/shared/lib/utils'

/**
 * Base shimmer block. The animation lives in `src/app/globals.css`
 * (`.skeleton-shimmer`) and is disabled under `prefers-reduced-motion`.
 * Skeletons are decorative, so they stay out of the accessibility tree.
 */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div aria-hidden="true" className={cn('skeleton-shimmer', className)} {...props} />
  )
}

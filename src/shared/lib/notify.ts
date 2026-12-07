import { toast } from 'sonner'

export interface NotifyOptions {
  description?: string
}

/**
 * Single entry point for user feedback. Sonner renders the toast stack with
 * `aria-live="polite"`, so every message announced here is announced once and
 * in a consistent visual style (see `src/components/ui/sonner.tsx`).
 *
 * Use `success` for completed actions, `error` for failures that need the
 * user's attention and `info` for neutral notices.
 */
export const notify = {
  success: (message: string, options?: NotifyOptions) =>
    toast.success(message, options),
  error: (message: string, options?: NotifyOptions) =>
    toast.error(message, options),
  info: (message: string, options?: NotifyOptions) => toast(message, options),
}

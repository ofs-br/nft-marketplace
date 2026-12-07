import { useEffect, useRef } from 'react'

/**
 * Remembers the element focused before an overlay opens and restores focus to
 * it when it closes.
 *
 * Radix only restores focus automatically when the dialog is opened through
 * its own `DialogTrigger`. Our shared `Sheet`/`ConfirmDialog` are controlled by
 * the caller (header button, filters button), so they restore focus
 * themselves, keeping keyboard users where they were instead of dropping them
 * on `<body>`.
 */
export function useFocusRestore(open: boolean) {
  const previousRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (open) {
      previousRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      return
    }

    const previous = previousRef.current
    previousRef.current = null
    if (!previous) return

    const frame = window.requestAnimationFrame(() => {
      if (document.contains(previous)) previous.focus()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [open])
}

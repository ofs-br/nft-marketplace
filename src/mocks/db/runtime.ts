type TimerHandle = ReturnType<typeof setTimeout>

const timers = new Map<string, TimerHandle>()

/** Schedule one mock-side effect per key, replacing any previous schedule. */
export function scheduleOnce(key: string, fn: () => void, delayMs: number) {
  clearTimer(key)
  timers.set(
    key,
    setTimeout(() => {
      timers.delete(key)
      fn()
    }, delayMs),
  )
}

export function clearTimer(key: string) {
  const existing = timers.get(key)
  if (existing !== undefined) {
    clearTimeout(existing)
    timers.delete(key)
  }
}

export function clearAllTimers() {
  for (const handle of timers.values()) clearTimeout(handle)
  timers.clear()
}

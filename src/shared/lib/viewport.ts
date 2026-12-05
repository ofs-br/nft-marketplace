const MOBILE_MEDIA_QUERY = '(max-width: 1023px)'

export function isMobileViewport() {
  if (typeof window === 'undefined') return false
  if (typeof window.matchMedia !== 'function') return false
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches
}

const CATALOG_SECTION_IDS = ['catalogo', 'catalogo-mobile'] as const

/**
 * Scrolls to the catalog section that is actually visible in the current
 * breakpoint. The desktop and mobile shells render their own anchor because
 * both stay mounted and are toggled with CSS.
 */
export function scrollToCatalog() {
  for (const id of CATALOG_SECTION_IDS) {
    const element = document.getElementById(id)
    if (element && element.getClientRects().length > 0) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return true
    }
  }
  return false
}

export function scrollToTop() {
  window.scrollTo({ top: 0 })
}

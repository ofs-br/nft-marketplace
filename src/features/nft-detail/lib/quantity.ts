import type { NftEdition } from '@/shared/contracts/catalog'

export interface EditionLimits {
  /** Maximum units the buyer may add in a single order. */
  maxPerOrder: number
  /** Current stock for the edition. */
  available: number
  /** Effective upper bound for the quantity selector. */
  maxQuantity: number
  isSoldOut: boolean
}

type EditionAvailability = Pick<NftEdition, 'availableQty' | 'maxPerOrder'>

/**
 * Purchase limit for an edition: the buyer can never request more than the
 * remaining stock nor more than the per-order cap. Sold-out editions resolve
 * to zero so the UI can disable them instead of letting an invalid order start.
 */
export function getEditionLimits(edition: EditionAvailability): EditionLimits {
  const available = Math.max(0, Math.trunc(edition.availableQty))
  const maxPerOrder = Math.max(1, Math.trunc(edition.maxPerOrder))
  const maxQuantity = Math.min(available, maxPerOrder)

  return {
    maxPerOrder,
    available,
    maxQuantity,
    isSoldOut: available <= 0,
  }
}

/** Keeps the selected quantity inside `[1, maxQuantity]` using integers only. */
export function clampQuantity(quantity: number, maxQuantity: number): number {
  if (maxQuantity <= 0) return 0
  if (!Number.isFinite(quantity)) return 1
  return Math.min(Math.max(Math.trunc(quantity), 1), maxQuantity)
}

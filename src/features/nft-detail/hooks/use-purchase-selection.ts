import { useState } from 'react'
import type { NftDetail, NftEdition } from '@/shared/contracts/catalog'
import { clampQuantity, getEditionLimits } from '../lib/quantity'

const EMPTY_EDITION: Pick<NftEdition, 'availableQty' | 'maxPerOrder'> = {
  availableQty: 0,
  maxPerOrder: 1,
}

/**
 * Edition + quantity state shared by the desktop and mobile detail layouts.
 * Quantity is always derived through `clampQuantity`, so a background refetch
 * that lowers the stock can never leave the buyer with an invalid value.
 */
export function usePurchaseSelection(nft: NftDetail) {
  const editions = nft.editions
  const defaultEdition = editions.find((edition) => edition.availableQty > 0) ?? editions[0]
  const [preferredEditionId, setPreferredEditionId] = useState<string | undefined>(
    defaultEdition?.id,
  )
  const selectedEdition =
    editions.find((edition) => edition.id === preferredEditionId) ?? defaultEdition
  const limits = getEditionLimits(selectedEdition ?? EMPTY_EDITION)
  const [requestedQuantity, setRequestedQuantity] = useState(1)
  const quantity = clampQuantity(requestedQuantity, limits.maxQuantity)

  const selectEdition = (editionId: string) => {
    setPreferredEditionId(editionId)
    const nextEdition = editions.find((edition) => edition.id === editionId)
    const nextLimits = getEditionLimits(nextEdition ?? EMPTY_EDITION)
    setRequestedQuantity((current) => clampQuantity(current, nextLimits.maxQuantity))
  }

  return {
    editions,
    selectedEdition,
    limits,
    quantity,
    canBuy: Boolean(selectedEdition) && limits.maxQuantity > 0,
    selectEdition,
    increaseQuantity: () =>
      setRequestedQuantity((current) => clampQuantity(current + 1, limits.maxQuantity)),
    decreaseQuantity: () =>
      setRequestedQuantity((current) => clampQuantity(current - 1, limits.maxQuantity)),
  }
}

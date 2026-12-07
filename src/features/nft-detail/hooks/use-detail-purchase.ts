import type { ApiError } from '@/shared/contracts/common'
import type { NftDetail } from '@/shared/contracts/catalog'
import { notify } from '@/shared/lib/notify'
import { useAddToCart } from '@/app/hooks/use-add-to-cart'
import { usePurchaseSelection } from './use-purchase-selection'

/**
 * Combines the edition/quantity selection with the add-to-cart mutation and
 * the user-facing feedback. The cart is invalidated by the mutation hook, so
 * the header badge and the cart page stay in sync.
 */
export function useDetailPurchase(nft: NftDetail) {
  const selection = usePurchaseSelection(nft)
  const mutation = useAddToCart()

  const addToCart = () => {
    const edition = selection.selectedEdition
    if (!edition || selection.quantity <= 0) return

    mutation.mutate(
      { nftId: nft.id, editionId: edition.id, quantity: selection.quantity },
      {
        onSuccess: () => {
          notify.success('Adicionado ao carrinho', {
            description: `${selection.quantity}× ${edition.label} • ${nft.name}`,
          })
        },
        onError: (error) => {
          const apiError = error as Partial<ApiError>
          notify.error('Não foi possível adicionar ao carrinho', {
            description: apiError.message ?? 'Verifique a disponibilidade e tente novamente.',
          })
        },
      },
    )
  }

  return { ...selection, addToCart, isAdding: mutation.isPending }
}

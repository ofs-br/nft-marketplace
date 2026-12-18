import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQueries } from '@tanstack/react-query'
import { ErrorState } from '@/components/shared/error-state'
import { Skeleton } from '@/components/shared/skeleton'
import { useCart } from '@/app/hooks/use-cart'
import { useCartQuote } from '@/app/hooks/use-cart-quote'
import { useRemoveCartItem } from '@/app/hooks/use-remove-cart-item'
import { useUpdateCartItem } from '@/app/hooks/use-update-cart-item'
import { getNftDetail } from '@/shared/api/catalog-client'
import type { ApiError } from '@/shared/contracts/common'
import { nftImage } from '@/app/lib/nft-images'
import { queryKeys } from '@/shared/query/keys'
import { notify } from '@/shared/lib/notify'
import { NftCard } from '@/features/catalog/components/nft-card'
import { useCatalog } from '@/app/hooks/use-catalog'
import { useFavorites } from '@/app/hooks/use-favorites'
import { buildCartLines } from '../lib/cart-lines'
import { CartLineItem } from './cart-line-item'
import { CartSummary } from './cart-summary'
import { CartEmpty, CartPageSkeleton } from './cart-states'

function couponErrorMessage(error: unknown) {
  if (!error || typeof error !== 'object') return null
  const apiError = error as Partial<ApiError>
  const detail = apiError.details?.find((item) => item.field === 'couponCode' || item.code?.includes('COUPON'))
  return detail?.message ?? (apiError.code === 'VALIDATION_ERROR' ? apiError.message ?? 'Cupom inválido.' : null)
}

export function CartPage() {
  const cartQuery = useCart()
  const [couponCode, setCouponCode] = useState<string | undefined>(undefined)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [couponTouched, setCouponTouched] = useState(false)
  const effectiveCoupon = couponTouched ? couponCode : (couponCode ?? cartQuery.data?.couponCode)
  const activeCoupon = couponError ? undefined : effectiveCoupon
  const quoteQuery = useCartQuote(cartQuery.data?.id, activeCoupon, Boolean(cartQuery.data && cartQuery.data.items.length > 0))
  const updateItem = useUpdateCartItem()
  const removeItem = useRemoveCartItem()
  const favorites = useFavorites('/cart')
  const related = useCatalog({ page: 1, pageSize: 8, sort: 'popular' })

  const detailQueries = useQueries({
    queries: (cartQuery.data?.items ?? []).map((item) => ({
      queryKey: queryKeys.nfts.detail(item.nftId),
      queryFn: ({ signal }: { signal: AbortSignal }) => getNftDetail(item.nftId, signal),
      staleTime: 60_000,
    })),
  })

  const nftsById = useMemo(() => {
    const map: Record<string, (typeof detailQueries)[number]['data']> = {}
    detailQueries.forEach((query) => {
      if (query.data) map[query.data.id] = query.data
    })
    return map
  }, [detailQueries])

  const cart = cartQuery.data
  const lines = useMemo(() => (cart ? buildCartLines({ cart, quote: quoteQuery.data, nftsById }) : []), [cart, quoteQuery.data, nftsById])
  const detailsLoading = detailQueries.some((query) => query.isPending)

  if (cartQuery.isPending || cartQuery.isScopeLoading) return <CartPageSkeleton />
  if (cartQuery.isError || !cart) {
    return (
      <div className="mx-auto max-w-kurio px-6 py-10 lg:px-0">
        <h1 className="text-headline-sm font-semibold">Carrinho</h1>
        <ErrorState
          title="Não foi possível carregar o carrinho."
          description={(cartQuery.error as Partial<ApiError>)?.message ?? 'Verifique sua conexão e tente novamente.'}
          onRetry={() => void cartQuery.refetch()}
        />
      </div>
    )
  }
  if (cart.items.length === 0) return <CartEmpty />

  const busy = updateItem.isPending || removeItem.isPending
  const quoteCouponError = couponErrorMessage(quoteQuery.error)
  const shownCouponError = couponError ?? quoteCouponError
  const relatedItems = (related.catalog.data?.items ?? []).filter((item) => !cart.items.some((cartItem) => cartItem.nftId === item.id)).slice(0, 5)

  const onRemove = (line: { id: string; name: string }) => {
    removeItem.mutate(
      { itemId: line.id },
      {
        onSuccess: () => notify.success('Item removido do carrinho', { description: line.name }),
        onError: (error) => notify.error('Não foi possível remover o item', { description: (error as Partial<ApiError> | null)?.message ?? 'Tente novamente.' }),
      },
    )
  }

  const onChangeQty = (itemId: string, quantity: number) => {
    updateItem.mutate(
      { itemId, quantity },
      {
        onError: (error) => notify.error('Não foi possível atualizar a quantidade', { description: (error as Partial<ApiError> | null)?.message ?? 'Verifique a disponibilidade e tente novamente.' }),
      },
    )
  }

  return (
    <div className="mx-auto max-w-kurio space-y-12 px-6 py-10 lg:px-0">
      <section aria-label="Carrinho de NFTs">
        <h1 className="text-headline-sm font-semibold">Seu carrinho</h1>
        <nav aria-label="Trilha de navegação" className="mt-4 font-mono text-label-lg">
          <Link to="/" search={{ page: 1 }} className="text-foreground transition-colors hover:text-accent">Início</Link>
          <span aria-hidden="true" className="text-text-muted"> / </span>
          <Link to="/" search={{ page: 1 }} hash="catalogo" className="text-foreground transition-colors hover:text-accent">Mercado</Link>
          <span aria-hidden="true" className="text-text-muted"> / </span>
          <span className="font-bold text-accent">Carrinho</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_var(--spacing-cart-summary)] lg:items-start">
          <div>
            <div className="hidden border-b border-primary pb-3 font-mono text-body-lg font-bold text-foreground lg:grid lg:grid-cols-[minmax(0,1fr)_var(--spacing-cart-col-price)_var(--spacing-cart-col-qty)_var(--spacing-cart-col-total)_var(--spacing-cart-col-remove)] lg:gap-6">
              <span>NFTs</span>
              <span>Preço</span>
              <span>Edições</span>
              <span>Total</span>
              <span className="sr-only">Remover</span>
            </div>

            {lines.map((line) => (
              <CartLineItem
                key={line.id}
                line={line}
                busy={busy}
                onDecrease={() => onChangeQty(line.id, Math.max(1, line.quantity - 1))}
                onIncrease={() => onChangeQty(line.id, line.quantity + 1)}
                onRemove={() => onRemove(line)}
              />
            ))}

            {detailsLoading ? (
              <p className="mt-4 font-mono text-helper text-text-muted" aria-live="polite">Carregando detalhes dos itens...</p>
            ) : null}
          </div>

          <CartSummary
            quote={quoteQuery.data}
            quoteLoading={quoteQuery.isPending && !quoteQuery.data}
            quoteUpdating={quoteQuery.isFetching}
            couponError={shownCouponError}
            onApplyCoupon={(code) => { setCouponTouched(true); setCouponError(null); setCouponCode(code) }}
            onClearCoupon={() => { setCouponTouched(true); setCouponError(null); setCouponCode(undefined) }}
          />
        </div>

        {quoteQuery.isError && !quoteCouponError ? (
          <div className="mt-6">
            <ErrorState
              title="Não foi possível atualizar a cotação."
              description={(quoteQuery.error as Partial<ApiError>)?.message ?? 'Os totais podem estar desatualizados. Tente novamente.'}
              onRetry={() => void quoteQuery.refetch()}
            />
          </div>
        ) : null}
      </section>

      <section aria-labelledby="cart-related-title" className="space-y-6">
        <div className="space-y-3">
          <h2 id="cart-related-title" className="font-mono text-detail-tab font-bold text-accent">Colecionadores também viram</h2>
          <div className="border-b border-primary/70" />
        </div>
        {related.catalog.isPending && !related.catalog.data ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5 lg:gap-6" aria-busy="true">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index}>
                <Skeleton className="aspect-nft-card rounded-sm" />
                <Skeleton className="mt-3 h-4 w-4/5 rounded-sm" />
              </div>
            ))}
          </div>
        ) : relatedItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-6">
            {relatedItems.map((nft) => (
              <NftCard
                key={nft.id}
                nft={{ ...nft, imageUrl: nft.imageUrl || nftImage(nft.id, '') }}
                favorite={favorites.isFavorite(nft.id)}
                favoritePending={favorites.isPending}
                onToggleFavorite={() => favorites.toggleFavorite(nft)}
              />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  )
}

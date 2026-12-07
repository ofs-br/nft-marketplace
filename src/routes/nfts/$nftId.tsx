import { Link, createFileRoute } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { ErrorState } from '@/components/shared/error-state'
import { useFavorites } from '@/app/hooks/use-favorites'
import { useNftDetail } from '@/app/hooks/use-nft-detail'
import type { ApiError } from '@/shared/contracts/common'
import type { NftSummary } from '@/shared/contracts/catalog'
import {
  DesktopNftDetail,
  MobileNftDetail,
} from '@/features/nft-detail/components/nft-detail-layouts'
import { NftDetailSkeleton } from '@/features/nft-detail/components/nft-detail-skeleton'

export const Route = createFileRoute('/nfts/$nftId')({
  component: NftDetailPage,
})

function isNotFoundError(error: unknown) {
  const candidate = error as Partial<ApiError> | null | undefined
  return candidate?.status === 404 || candidate?.code === 'NOT_FOUND'
}

function NftDetailPage() {
  const { nftId } = Route.useParams()
  const detail = useNftDetail(nftId)
  const favorites = useFavorites(`/nfts/${nftId}`)

  if (detail.isPending) return <NftDetailSkeleton />

  if (detail.isError && isNotFoundError(detail.error)) {
    return <NftNotFound nftId={nftId} />
  }

  if (detail.isError || !detail.data) {
    return (
      <div className="flex min-h-detail-hero items-center justify-center">
        <ErrorState
          title="Não foi possível carregar este NFT."
          description="Verifique sua conexão e tente novamente."
          onRetry={() => void detail.refetch()}
        />
      </div>
    )
  }

  const nft = detail.data
  const layoutProps = {
    nft,
    favorite: favorites.isFavorite(nft.id),
    favoritePending: favorites.isPending,
    onToggleFavorite: () => favorites.toggleFavorite(nft),
    isFavorite: favorites.isFavorite,
    onToggleRelatedFavorite: (related: NftSummary) =>
      favorites.toggleFavorite(related),
  }

  return (
    <>
      <DesktopNftDetail {...layoutProps} />
      <MobileNftDetail {...layoutProps} />
    </>
  )
}

function NftNotFound({ nftId }: { nftId: string }) {
  return (
    <section
      aria-labelledby="nft-not-found-title"
      className="mx-auto flex max-w-auth flex-col items-center gap-4 border border-outline-variant bg-card p-8 text-center"
    >
      <h1
        id="nft-not-found-title"
        className="font-mono text-headline-md font-bold text-foreground"
      >
        NFT não encontrado
      </h1>
      <p className="font-mono text-body-md text-text-secondary">
        O NFT &quot;{nftId}&quot; não existe ou foi removido do mercado.
      </p>
      <Button asChild variant="outline">
        <Link to="/" search={{ page: 1 }}>
          Voltar ao mercado
        </Link>
      </Button>
    </section>
  )
}

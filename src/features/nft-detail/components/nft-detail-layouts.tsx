import { Link } from '@tanstack/react-router'
import { Heart, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { Skeleton } from '@/components/shared/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { NftDetail, NftSummary } from '@/shared/contracts/catalog'
import { cn } from '@/shared/lib/utils'
import { NftCard } from '@/features/catalog/components/nft-card'
import { useDetailPurchase } from '../hooks/use-detail-purchase'
import { useRelatedNfts } from '../hooks/use-related-nfts'
import { EditionPicker } from './edition-picker'
import { DesktopNftGallery, MobileNftHero } from './nft-gallery'
import { QuantityStepper } from './quantity-stepper'
import { ShareLinks } from './share-links'

export interface NftDetailLayoutProps {
  nft: NftDetail
  favorite: boolean
  favoritePending?: boolean
  onToggleFavorite: () => void
  isFavorite: (nftId: string) => boolean
  onToggleRelatedFavorite: (nft: NftSummary) => void
}

function tokenLabel(nft: NftDetail) {
  const suffix = nft.id.replace(/^nft_/, '').padStart(4, '0')
  return `#${suffix}`
}

function availabilityLabel(nft: NftDetail, availableQty?: number) {
  if (nft.editions.length === 0) return 'Sem edições'
  if (availableQty !== undefined && availableQty > 0) {
    return `${availableQty} disponíveis`
  }
  return 'Edição esgotada'
}

function TokenInfo({ nft, editionLabel }: { nft: NftDetail; editionLabel?: string }) {
  return (
    <dl className="space-y-2 font-mono text-label-lg text-secondary">
      <div className="flex flex-wrap gap-1">
        <dt>ID do token:</dt>
        <dd>{tokenLabel(nft)}</dd>
      </div>
      <div className="flex flex-wrap gap-1">
        <dt>Coleção:</dt>
        <dd>{nft.collection}</dd>
      </div>
      <div className="flex flex-wrap gap-1">
        <dt>Atributos:</dt>
        <dd>
          {nft.category}, {nft.network}
          {editionLabel ? `, ${editionLabel}` : ''}
        </dd>
      </div>
    </dl>
  )
}

function DetailTabs({ nft }: { nft: NftDetail }) {
  const description =
    nft.description ??
    `${nft.name} faz parte da coleção ${nft.collection}, publicada na rede ${nft.network}.`
  const editionSummary = nft.editions
    .map((edition) => `${edition.label} (${edition.priceEth} ETH)`)
    .join(', ')

  return (
    <Tabs defaultValue="details">
      <TabsList
        variant="line"
        className="h-control-sm w-full justify-start gap-8 border-b border-outline-variant"
      >
        <TabsTrigger
          value="details"
          className="border-b-2 border-transparent pb-2 text-detail-tab font-bold data-[state=active]:border-primary data-[state=active]:text-accent"
        >
          Detalhes do NFT
        </TabsTrigger>
        <TabsTrigger
          value="metadata"
          className="border-b-2 border-transparent pb-2 text-detail-tab font-bold data-[state=active]:border-primary data-[state=active]:text-accent"
        >
          Informações do token
        </TabsTrigger>
      </TabsList>
      <TabsContent value="details" className="pt-6">
        <p className="max-w-hero-copy font-mono text-body-md leading-relaxed text-text-secondary">
          {description}
        </p>
      </TabsContent>
      <TabsContent value="metadata" className="pt-6">
        <dl className="grid gap-6 font-mono text-body-md sm:grid-cols-3">
          <div>
            <dt className="text-label-lg font-bold text-foreground">Token:</dt>
            <dd className="mt-2 text-text-secondary">{tokenLabel(nft)}</dd>
          </div>
          <div>
            <dt className="text-label-lg font-bold text-foreground">Coleção:</dt>
            <dd className="mt-2 text-text-secondary">{nft.collection}</dd>
          </div>
          <div>
            <dt className="text-label-lg font-bold text-foreground">Rede:</dt>
            <dd className="mt-2 text-text-secondary">{nft.network}</dd>
          </div>
          <div>
            <dt className="text-label-lg font-bold text-foreground">Categoria:</dt>
            <dd className="mt-2 text-text-secondary">{nft.category}</dd>
          </div>
          <div>
            <dt className="text-label-lg font-bold text-foreground">Edições:</dt>
            <dd className="mt-2 text-text-secondary">
              {editionSummary || 'Sem edições'}
            </dd>
          </div>
          <div>
            <dt className="text-label-lg font-bold text-foreground">
              Disponibilidade:
            </dt>
            <dd className="mt-2 text-text-secondary">
              {nft.availableQty} unidades
            </dd>
          </div>
        </dl>
      </TabsContent>
    </Tabs>
  )
}

function RelatedProducts({
  nft,
  isFavorite,
  onToggleRelatedFavorite,
}: Pick<NftDetailLayoutProps, 'nft' | 'isFavorite' | 'onToggleRelatedFavorite'>) {
  const related = useRelatedNfts(nft)

  if (related.isPending) {
    return (
      <section aria-labelledby="related-title" aria-busy="true">
        <h2
          id="related-title"
          className="font-mono text-detail-tab font-bold text-accent"
        >
          Mais desta coleção
        </h2>
        <div className="mt-6 grid grid-cols-5 gap-6">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="min-w-0">
              <Skeleton className="aspect-nft-card rounded-sm" />
              <Skeleton className="mt-3 h-gutter-md w-4/5 rounded-sm" />
              <Skeleton className="mt-2 h-gutter-md w-2/5 rounded-sm" />
            </div>
          ))}
        </div>
      </section>
    )
  }

  if (related.isError || related.items.length === 0) return null

  return (
    <section aria-labelledby="related-title">
      <h2
        id="related-title"
        className="font-mono text-detail-tab font-bold text-accent"
      >
        Mais desta coleção
      </h2>
      <Carousel
        opts={{ align: 'start' }}
        className="mt-6"
        aria-label="Mais desta coleção"
      >
        <CarouselContent>
          {related.items.map((item) => (
            <CarouselItem
              key={item.id}
              className="basis-1/2 pl-gutter-md lg:basis-1/3 xl:basis-1/5"
            >
              <NftCard
                nft={item}
                favorite={isFavorite(item.id)}
                onToggleFavorite={() => onToggleRelatedFavorite(item)}
                badgeLabel={item.availableQty <= 2 ? 'RARO' : undefined}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="-left-4" />
        <CarouselNext className="-right-4" />
      </Carousel>
    </section>
  )
}

export function DesktopNftDetail({
  nft,
  favorite,
  favoritePending,
  onToggleFavorite,
  isFavorite,
  onToggleRelatedFavorite,
}: NftDetailLayoutProps) {
  const purchase = useDetailPurchase(nft)
  const priceEth = purchase.selectedEdition?.priceEth ?? nft.priceEth
  const availability = availabilityLabel(
    nft,
    purchase.selectedEdition?.availableQty,
  )

  return (
    <article className="hidden lg:block">
      <nav aria-label="Trilha de navegação" className="font-mono text-label-lg">
        <Link
          to="/"
          search={{ page: 1 }}
          className="text-foreground transition-colors hover:text-accent"
        >
          Início
        </Link>
        <span aria-hidden="true" className="text-text-muted">
          {' / '}
        </span>
        <Link
          to="/"
          search={{ page: 1 }}
          hash="catalogo"
          className="font-bold text-accent transition-colors hover:text-primary"
        >
          Mercado
        </Link>
      </nav>

      <div className="mt-10 grid grid-cols-[minmax(0,var(--container-detail-gallery))_minmax(0,var(--container-detail-copy))] justify-between gap-gutter-xl">
        <DesktopNftGallery nft={nft} />

        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-col gap-3">
            <h1
              id="desktop-nft-detail-title"
              className="font-mono text-detail-title font-bold text-foreground"
            >
              {nft.name}
            </h1>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-detail-price font-bold text-accent">
                {priceEth} ETH
              </p>
              <span className="inline-flex rounded-full border border-primary px-3 py-1 font-mono text-label-sm font-medium text-accent">
                {availability}
              </span>
            </div>
          </div>

          <hr className="border-primary" />

          <section aria-labelledby="desktop-nft-about">
            <h2
              id="desktop-nft-about"
              className="font-mono text-label-lg font-bold text-foreground"
            >
              Sobre este NFT:
            </h2>
            <p className="mt-3 font-mono text-body-md text-text-secondary">
              {nft.description ??
                `${nft.name} faz parte da coleção ${nft.collection}, publicada na rede ${nft.network}.`}
            </p>
          </section>

          <EditionPicker
            nftId={nft.id}
            editions={purchase.editions}
            selectedEdition={purchase.selectedEdition}
            onSelect={purchase.selectEdition}
          />

          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono text-label-lg font-bold text-foreground">
              Quantidade:
            </span>
            <QuantityStepper
              quantity={purchase.quantity}
              maxQuantity={purchase.limits.maxQuantity}
              disabled={!purchase.canBuy}
              onDecrease={purchase.decreaseQuantity}
              onIncrease={purchase.increaseQuantity}
            />
          </div>

          {!purchase.canBuy ? (
            <p role="status" className="font-mono text-label-md text-error">
              Edição esgotada. Escolha outra edição disponível para continuar.
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              onClick={purchase.addToCart}
              disabled={!purchase.canBuy || purchase.isAdding}
              className="h-control w-detail-action rounded-cta p-0 text-label-md font-bold"
            >
              {purchase.isAdding ? 'ADICIONANDO…' : 'COMPRAR'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onToggleFavorite}
              disabled={favoritePending}
              aria-pressed={favorite}
              className={cn(
                'h-control w-detail-action gap-2 rounded-cta border-primary p-0 text-label-md font-medium text-accent',
                favorite && 'bg-primary/10',
              )}
            >
              <Heart
                className="h-icon-xs w-icon-xs"
                fill={favorite ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              Favoritar
            </Button>
          </div>

          <TokenInfo nft={nft} editionLabel={purchase.selectedEdition?.label} />
          <ShareLinks name={nft.name} />
        </div>
      </div>

      <div className="mt-16">
        <DetailTabs nft={nft} />
      </div>

      <div className="mt-16">
        <RelatedProducts
          nft={nft}
          isFavorite={isFavorite}
          onToggleRelatedFavorite={onToggleRelatedFavorite}
        />
      </div>
    </article>
  )
}

export function MobileNftDetail({
  nft,
  favorite,
  favoritePending,
  onToggleFavorite,
}: NftDetailLayoutProps) {
  const purchase = useDetailPurchase(nft)
  const priceEth = purchase.selectedEdition?.priceEth ?? nft.priceEth
  const availability = availabilityLabel(
    nft,
    purchase.selectedEdition?.availableQty,
  )

  return (
    <article className="-mx-page-margin -mt-gutter-xl pb-detail-buybar lg:hidden">
      <MobileNftHero
        nft={nft}
        favorite={favorite}
        favoritePending={favoritePending}
        onToggleFavorite={onToggleFavorite}
      />

      <section
        aria-labelledby="mobile-nft-detail-title"
        className="-mt-detail-sheet-overlap relative rounded-t-sheet bg-card px-6 pb-6 pt-8"
      >
        <div className="flex items-start justify-between gap-4">
          <h1
            id="mobile-nft-detail-title"
            className="font-mono text-title-lg font-bold text-foreground"
          >
            {nft.name}
          </h1>
          <span className="inline-flex shrink-0 rounded-full border border-primary px-3 py-1 font-mono text-label-sm font-medium text-accent">
            {availability}
          </span>
        </div>

        <p className="mt-4 font-mono text-body-sm text-text-secondary">
          {nft.description ??
            `${nft.name} faz parte da coleção ${nft.collection}, publicada na rede ${nft.network}.`}
        </p>

        <div className="mt-6">
          <EditionPicker
            nftId={nft.id}
            editions={purchase.editions}
            selectedEdition={purchase.selectedEdition}
            variant="mobile"
            onSelect={purchase.selectEdition}
          />
        </div>

        <div className="mt-6">
          <TokenInfo nft={nft} editionLabel={purchase.selectedEdition?.label} />
        </div>

        {!purchase.canBuy ? (
          <p role="status" className="mt-4 font-mono text-label-md text-error">
            Edição esgotada. Escolha outra edição disponível para continuar.
          </p>
        ) : null}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-kurio rounded-t-buybar bg-card px-6 pb-9 pt-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-label-lg text-text-secondary">
              Qtd.
            </span>
            <QuantityStepper
              quantity={purchase.quantity}
              maxQuantity={purchase.limits.maxQuantity}
              disabled={!purchase.canBuy}
              variant="mobile"
              onDecrease={purchase.decreaseQuantity}
              onIncrease={purchase.increaseQuantity}
            />
          </div>
          <p className="font-mono text-title-lg font-bold text-accent">
            {priceEth} ETH
          </p>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Button
            type="button"
            onClick={purchase.addToCart}
            disabled={!purchase.canBuy || purchase.isAdding}
            className="h-detail-buy w-detail-buy-width rounded-buybar bg-[image:var(--gradient-buy)] p-0 text-body-lg font-bold text-primary-foreground"
          >
            {purchase.isAdding ? 'Adicionando…' : 'Comprar NFT'}
          </Button>
          <Button
            asChild
            variant="icon"
            className="h-detail-buy-icon w-detail-buy-icon rounded-full border-0 bg-surface-raised p-0 text-primary"
          >
            <Link to="/cart" aria-label="Ver carrinho">
              <ShoppingBag className="h-icon-sm w-icon-sm" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  )
}

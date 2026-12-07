import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Heart } from 'lucide-react'
import type { NftDetail } from '@/shared/contracts/catalog'
import { nftGalleryImage, nftImage } from '@/app/lib/nft-images'
import { cn } from '@/shared/lib/utils'

function gallerySources(nft: NftDetail) {
  const fallback = nftImage(nft.id, nft.imageUrl)
  const paths = nft.gallery.length ? nft.gallery : [nft.imageUrl]
  return paths.map((path) => nftGalleryImage(path, fallback))
}

function useActiveGalleryImage(nft: NftDetail) {
  const sources = gallerySources(nft)
  const [rawIndex, setRawIndex] = useState(0)
  const activeIndex = Math.min(rawIndex, Math.max(0, sources.length - 1))

  return {
    sources,
    activeIndex,
    activeSource: sources[activeIndex] ?? nftImage(nft.id, nft.imageUrl),
    selectImage: setRawIndex,
  }
}

export function DesktopNftGallery({ nft }: { nft: NftDetail }) {
  const { sources, activeIndex, activeSource, selectImage } = useActiveGalleryImage(nft)

  return (
    <div className="flex shrink-0 gap-7">
      <div
        role="group"
        aria-label="Miniaturas da galeria"
        className="flex w-artwork-thumb flex-col gap-4"
      >
        {sources.map((source, index) => (
          <button
            key={`${source}-${index}`}
            type="button"
            aria-label={`Ver imagem ${index + 1} de ${nft.name}`}
            aria-pressed={index === activeIndex}
            onClick={() => selectImage(index)}
            className={cn(
              'h-artwork-thumb w-artwork-thumb overflow-hidden rounded-md border-2 bg-card p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              index === activeIndex
                ? 'border-primary'
                : 'border-transparent hover:border-outline-variant',
            )}
          >
            <img
              src={source}
              alt=""
              className="h-full w-full rounded-sm object-cover"
              loading="lazy"
            />
          </button>
        ))}
      </div>
      <div className="h-artwork-main w-artwork-main rounded-md bg-card p-4">
        <img
          key={activeSource}
          src={activeSource}
          alt={`${nft.name} — imagem ${activeIndex + 1} de ${sources.length}`}
          className="h-full w-full rounded-3xl object-cover"
        />
      </div>
    </div>
  )
}

interface MobileNftHeroProps {
  nft: NftDetail
  favorite: boolean
  favoritePending?: boolean
  onToggleFavorite: () => void
}

export function MobileNftHero({
  nft,
  favorite,
  favoritePending,
  onToggleFavorite,
}: MobileNftHeroProps) {
  const { sources, activeIndex, activeSource, selectImage } = useActiveGalleryImage(nft)

  return (
    <section className="relative min-h-detail-hero overflow-hidden rounded-sm bg-[image:var(--gradient-detail-hero)] px-7 pb-8 pt-6">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          search={{ page: 1 }}
          aria-label="Voltar ao mercado"
          className="inline-flex h-detail-round w-detail-round items-center justify-center rounded-full bg-surface-raised text-foreground transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ArrowLeft className="h-icon-sm w-icon-sm" aria-hidden="true" />
        </Link>
        <button
          type="button"
          aria-label={
            favorite ? `Remover ${nft.name} dos favoritos` : `Adicionar ${nft.name} aos favoritos`
          }
          aria-pressed={favorite}
          disabled={favoritePending}
          onClick={onToggleFavorite}
          className="inline-flex h-detail-round w-detail-round items-center justify-center rounded-full bg-surface-raised text-primary transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
        >
          <Heart
            className="h-icon-sm w-icon-sm"
            fill={favorite ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="mt-4 overflow-hidden rounded-3xl bg-card">
        <img
          key={activeSource}
          src={activeSource}
          alt={`${nft.name} — imagem ${activeIndex + 1} de ${sources.length}`}
          className="aspect-square w-full object-cover"
        />
      </div>

      <div
        role="group"
        aria-label="Imagens do NFT"
        className="mt-4 flex items-center justify-center gap-2"
      >
        {sources.map((_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Ver imagem ${index + 1} de ${nft.name}`}
            aria-pressed={index === activeIndex}
            onClick={() => selectImage(index)}
            className={cn(
              'h-detail-dot rounded-full bg-primary transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              index === activeIndex ? 'w-detail-dot-active' : 'w-detail-dot opacity-50',
            )}
          />
        ))}
      </div>
    </section>
  )
}

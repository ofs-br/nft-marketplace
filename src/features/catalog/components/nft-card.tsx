import { Link } from '@tanstack/react-router'
import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { NftSummary } from '@/shared/contracts/catalog'
import { nftImage } from '@/app/lib/nft-images'
import { cn } from '@/shared/lib/utils'

type NftCardProps = {
  nft: NftSummary
  favorite: boolean
  onToggleFavorite: () => void
  favoritePending?: boolean
  variant?: 'desktop' | 'mobile'
  badgeLabel?: string
}

export function NftCard({ nft, favorite, onToggleFavorite, favoritePending, variant = 'desktop', badgeLabel }: NftCardProps) {
  const isMobile = variant === 'mobile'

  return (
    <article className="group relative min-w-0">
      <Link
        to="/nfts/$nftId"
        params={{ nftId: nft.id }}
        className={cn('block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary', isMobile ? 'rounded-2xl' : 'rounded-sm')}
        aria-label={`Ver detalhes de ${nft.name}`}
      >
        <div
          className={cn(
            'relative overflow-hidden bg-card',
            isMobile
              ? 'rounded-2xl bg-[image:var(--gradient-nft-card)] p-1 pb-2'
              : 'aspect-nft-card rounded-sm',
          )}
        >
          <img
            src={nftImage(nft.id, nft.imageUrl)}
            alt={`Obra ${nft.name}`}
            className={cn(
              'object-cover transition-transform duration-200 group-hover:scale-[1.02]',
              isMobile ? 'aspect-square w-full rounded-xl' : 'h-full w-full',
            )}
            loading="lazy"
          />
          {badgeLabel ? (
            <span className="absolute bottom-3 left-3 rounded-sm bg-primary px-2 py-1 font-mono text-meta font-medium text-primary-foreground">
              {badgeLabel}
            </span>
          ) : null}
        </div>
        <div className={cn(isMobile ? 'px-2 pt-2' : 'pt-3')}>
          <h3 className={cn('truncate font-mono text-foreground', isMobile ? 'text-label-lg font-normal' : 'text-body-lg font-normal leading-4')}>
            {nft.name}
          </h3>
          <p className={cn('font-mono font-bold text-accent', isMobile ? 'mt-0.5 text-body-lg leading-4' : 'mt-1 text-title-md leading-4')}>
            {nft.priceEth} ETH
          </p>
        </div>
      </Link>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(
          'absolute border-0 p-0 text-primary hover:bg-surface-raised/80 hover:text-accent',
          isMobile
            ? 'right-2 top-2 h-icon-md w-icon-md rounded-full bg-surface-raised opacity-100 shadow-[var(--shadow-inset-border)]'
            : 'right-2 top-2 h-control-xs w-control-xs rounded-full bg-background/60 opacity-100 backdrop-blur-sm lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100',
        )}
        aria-label={favorite ? `Remover ${nft.name} dos favoritos` : `Adicionar ${nft.name} aos favoritos`}
        aria-pressed={favorite}
        disabled={favoritePending}
        onClick={onToggleFavorite}
      >
        <Heart size={isMobile ? 14 : 16} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
      </Button>
    </article>
  )
}

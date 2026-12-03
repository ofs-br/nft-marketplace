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
        className={cn('block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d28a4c]', isMobile ? 'rounded-[20px]' : 'rounded-sm')}
        aria-label={`Ver detalhes de ${nft.name}`}
      >
        <div
          className={cn(
            'relative overflow-hidden bg-[#241612]',
            isMobile
              ? 'rounded-[20px] bg-[linear-gradient(143.28deg,#241612_0%,#2f1d15_100%)] p-1 pb-2'
              : 'aspect-[0.94] rounded-sm',
          )}
        >
          <img
            src={nftImage(nft.id, nft.imageUrl)}
            alt={`Obra ${nft.name}`}
            className={cn(
              'object-cover transition-transform duration-200 group-hover:scale-[1.02]',
              isMobile ? 'aspect-square w-full rounded-[16px]' : 'h-full w-full',
            )}
            loading="lazy"
          />
          {badgeLabel ? (
            <span className="absolute bottom-3 left-3 rounded-sm bg-[#d28a4c] px-2 py-1 font-mono text-[13px] font-medium leading-4 text-[#140d0a]">
              {badgeLabel}
            </span>
          ) : null}
        </div>
        <div className={cn(isMobile ? 'px-2 pt-2' : 'pt-3')}>
          <h3 className={cn('truncate font-mono text-[#f5f1eb]', isMobile ? 'text-[15px] font-normal leading-5' : 'text-[16px] font-normal leading-4')}>
            {nft.name}
          </h3>
          <p className={cn('font-mono font-bold text-[#e89b55]', isMobile ? 'mt-0.5 text-[16px] leading-4' : 'mt-1 text-[18px] leading-4')}>
            {nft.priceEth} ETH
          </p>
        </div>
      </Link>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(
          'absolute border-0 p-0 text-[#d28a4c] hover:bg-[#2f1d15]/80 hover:text-[#e89b55]',
          isMobile
            ? 'right-2 top-2 h-7 w-7 rounded-full bg-[#2f1d15] opacity-100 shadow-[inset_0_0_0_1px_#3f2319]'
            : 'right-2 top-2 h-8 w-8 rounded-full bg-[#140d0a]/60 opacity-100 backdrop-blur-sm lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100',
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

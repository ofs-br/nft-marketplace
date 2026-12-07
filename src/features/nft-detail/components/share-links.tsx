import { Linkedin, MessageCircle, Twitter } from 'lucide-react'
import { notify } from '@/shared/lib/notify'
import { cn } from '@/shared/lib/utils'

interface ShareLinksProps {
  name: string
  className?: string
}

/**
 * Real share targets built from the current deep link. Copying uses the
 * clipboard when available; otherwise the user gets a clear failure toast
 * instead of a silent no-op.
 */
export function ShareLinks({ name, className }: ShareLinksProps) {
  const shareUrl = typeof window === 'undefined' ? '' : window.location.href
  const encodedUrl = encodeURIComponent(shareUrl)
  const encodedText = encodeURIComponent(`Confira ${name} no Kurio`)

  const handleCopy = async () => {
    if (!navigator.clipboard) {
      notify.error('Não foi possível copiar o link neste navegador.')
      return
    }
    try {
      await navigator.clipboard.writeText(shareUrl)
      notify.success('Link copiado', { description: name })
    } catch {
      notify.error('Não foi possível copiar o link.')
    }
  }

  const linkClassName =
    'inline-flex h-icon-md w-icon-md items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-raised hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <span className="font-mono text-label-lg font-bold text-foreground">
        Compartilhar este NFT:
      </span>
      <div className="flex items-center gap-1">
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noreferrer"
          aria-label={`Compartilhar ${name} no LinkedIn`}
          className={linkClassName}
        >
          <Linkedin className="h-icon-xs w-icon-xs" aria-hidden="true" />
        </a>
        <button
          type="button"
          aria-label="Copiar link do NFT"
          className={linkClassName}
          onClick={() => void handleCopy()}
        >
          <MessageCircle className="h-icon-xs w-icon-xs" aria-hidden="true" />
        </button>
        <a
          href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`}
          target="_blank"
          rel="noreferrer"
          aria-label={`Compartilhar ${name} no Twitter`}
          className={linkClassName}
        >
          <Twitter className="h-icon-xs w-icon-xs" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}

import { notify } from '@/shared/lib/notify'
import facebookIcon from '@/assets/icons/facebook.svg'
import googleIcon from '@/assets/icons/google.svg'
import { Button } from '@/components/ui/button'
import { cn } from '@/shared/lib/utils'

const providers = [
  {
    id: 'google',
    name: 'Google',
    label: 'Continuar com Google',
    icon: googleIcon,
    iconClassName: 'h-icon-sm w-icon-sm',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    label: 'Continuar com Facebook',
    icon: facebookIcon,
    iconClassName: 'h-icon-sm w-auto',
  },
] as const

export function SocialAuthButtons({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        <span className="font-mono text-meta text-foreground">
          Ou continue com
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      <div className="flex flex-col gap-4 px-5 sm:px-20">
        {providers.map((provider) => (
          <Button
            key={provider.id}
            type="button"
            variant="outline"
            className="h-control w-full justify-center gap-3 rounded-control border-input bg-transparent px-0 font-mono text-meta font-medium text-text-secondary hover:bg-surface-raised hover:text-foreground"
            onClick={() =>
              notify.info(`O login com ${provider.name} estará disponível em breve.`)
            }
          >
            <img
              src={provider.icon}
              alt=""
              aria-hidden="true"
              className={provider.iconClassName}
            />
            <span>{provider.label}</span>
          </Button>
        ))}
      </div>
    </div>
  )
}

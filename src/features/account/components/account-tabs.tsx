import { Link } from '@tanstack/react-router'
import { cn } from '@/shared/lib/utils'

export type AccountTab = 'profile' | 'wallets'

interface AccountTabsProps {
  active: AccountTab
}

const tabClassName =
  'inline-flex items-center justify-center rounded-control px-4 py-2 font-mono text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export function AccountTabs({ active }: AccountTabsProps) {
  return (
    <nav
      aria-label="Seções da conta"
      className="inline-flex w-fit items-center gap-1 rounded-md border border-outline bg-surface-soft p-tabs-inset"
    >
      <Link
        to="/profile"
        aria-current={active === 'profile' ? 'page' : undefined}
        className={cn(
          tabClassName,
          active === 'profile'
            ? 'bg-surface-raised text-primary'
            : 'text-text-secondary hover:text-foreground',
        )}
      >
        Perfil
      </Link>
      <Link
        to="/wallets"
        aria-current={active === 'wallets' ? 'page' : undefined}
        className={cn(
          tabClassName,
          active === 'wallets'
            ? 'bg-surface-raised text-primary'
            : 'text-text-secondary hover:text-foreground',
        )}
      >
        Carteiras
      </Link>
      <Link
        to="/profile"
        hash="seguranca"
        className={cn(
          tabClassName,
          'text-text-secondary hover:text-foreground',
        )}
      >
        Segurança
      </Link>
    </nav>
  )
}

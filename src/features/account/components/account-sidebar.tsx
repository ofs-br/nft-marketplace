import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  Download,
  Heart,
  HelpCircle,
  LogOut,
  ReceiptText,
  Tag,
  User,
  Wallet,
} from 'lucide-react'
import { ConfirmDialog } from '@/components/shared/confirm'
import { useLogout } from '@/features/auth/hooks/use-logout'
import { notify } from '@/shared/lib/notify'
import { cn } from '@/shared/lib/utils'

export type AccountSection = 'profile' | 'wallets'

interface AccountSidebarProps {
  active: AccountSection
}

const routeItems = [
  { id: 'profile' as const, label: 'Dados do perfil', to: '/profile' as const, icon: User },
  { id: 'wallets' as const, label: 'Carteiras', to: '/wallets' as const, icon: Wallet },
]

const pendingItems = [
  { id: 'activity', label: 'Atividade', icon: ReceiptText },
  { id: 'wishlist', label: 'Lista de interesse', icon: Heart },
  { id: 'offers', label: 'Ofertas', icon: Tag },
  { id: 'downloads', label: 'Arquivos baixados', icon: Download },
  { id: 'support', label: 'Suporte', icon: HelpCircle },
]

const itemClassName =
  'flex w-full items-center gap-gutter-sm rounded-control border border-transparent px-3 py-2.5 text-left font-mono text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export function AccountSidebar({ active }: AccountSidebarProps) {
  const [logoutOpen, setLogoutOpen] = useState(false)
  const navigate = useNavigate()
  const logout = useLogout({
    onSuccess: () => {
      void navigate({ to: '/', search: { page: 1 } })
    },
  })

  return (
    <aside
      aria-label="Menu da conta"
      className="flex flex-col gap-gutter-xs rounded-md border border-outline bg-card p-gutter-md"
    >
      <h2 className="px-3 py-2 font-mono text-title-md font-bold text-foreground">Meu perfil</h2>

      <nav className="flex flex-col gap-1">
        {routeItems.map((item) => {
          const isActive = item.id === active
          const Icon = item.icon
          return (
            <Link
              key={item.id}
              to={item.to}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                itemClassName,
                isActive
                  ? 'border-outline-variant bg-surface-raised text-primary'
                  : 'text-text-secondary hover:bg-surface-raised hover:text-foreground',
              )}
            >
              <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          )
        })}

        {pendingItems.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                notify.info('Este recurso estará disponível em breve.')
              }
              className={cn(itemClassName, 'text-text-secondary hover:bg-surface-raised hover:text-foreground')}
            >
              <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="mt-gutter-sm border-t border-outline pt-gutter-sm">
        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className={cn(itemClassName, 'text-coral hover:bg-surface-raised')}
        >
          <LogOut size={18} strokeWidth={1.7} aria-hidden="true" />
          <span>Sair</span>
        </button>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Sair da sua conta?"
        description="Você precisará entrar novamente para acessar sua carteira, favoritos e perfil."
        confirmLabel="Sair"
        cancelLabel="Cancelar"
        busy={logout.isPending}
        onConfirm={() => {
          logout.mutate(undefined, {
            onSuccess: () => setLogoutOpen(false),
          })
        }}
      />
    </aside>
  )
}

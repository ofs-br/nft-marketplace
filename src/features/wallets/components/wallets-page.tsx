import { useState } from 'react'
import { ErrorState } from '@/components/shared/error-state'
import { Skeleton } from '@/components/shared/skeleton'
import { AccountLayout } from '@/features/account/components/account-layout'
import { AccountTabs } from '@/features/account/components/account-tabs'
import type { ApiError } from '@/shared/contracts/common'
import { scrollBehavior } from '@/app/lib/scroll'
import { useWallets } from '../hooks/use-wallets'
import { PrimaryWalletForm } from './primary-wallet-form'
import { SecondaryWalletSection } from './secondary-wallet-section'

function WalletsSkeleton() {
  return (
    <div className="space-y-gutter-lg">
      <div className="space-y-gutter-sm border-b border-outline pb-gutter-sm">
        <Skeleton className="h-6 w-40 rounded-control" />
        <Skeleton className="h-4 w-80 rounded-control" />
      </div>
      <div className="grid gap-gutter-lg md:grid-cols-2">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="space-y-gutter-sm">
            <Skeleton className="h-4 w-32 rounded-control" />
            <Skeleton className="h-control w-full rounded-control" />
          </div>
        ))}
      </div>
      <Skeleton className="h-control w-control-save rounded-control" />
    </div>
  )
}

export function WalletsPage() {
  const walletsQuery = useWallets()
  const [secondaryOpen, setSecondaryOpen] = useState(false)

  const openSecondary = () => {
    setSecondaryOpen(true)
    requestAnimationFrame(() => {
      document
        .getElementById('carteira-secundaria')
        ?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
    })
  }

  return (
    <div className="space-y-gutter-lg">
      <AccountTabs active="wallets" />
      <AccountLayout active="wallets">
        <div className="flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-xs border-b border-outline pb-gutter-sm">
            <h1 className="font-mono text-headline-md font-bold text-foreground">
              Carteiras
            </h1>
            <p className="font-mono text-body-sm text-text-secondary">
              Estas carteiras ficam disponíveis no pagamento e para receber NFTs
              comprados.
            </p>
          </header>

          {walletsQuery.isPending ? (
            <WalletsSkeleton />
          ) : walletsQuery.isError ? (
            <ErrorState
              title="Não foi possível carregar suas carteiras."
              description={
                (walletsQuery.error as Partial<ApiError> | null)?.message ??
                'Verifique sua conexão e tente novamente.'
              }
              onRetry={() => void walletsQuery.refetch()}
            />
          ) : (
            (() => {
              const wallets = walletsQuery.data.items
              const primary = wallets.find((wallet) => wallet.isPrimary)
              const secondary = wallets.find((wallet) => !wallet.isPrimary)

              return (
                <>
                  <section
                    aria-labelledby="primary-wallet-title"
                    className="flex flex-col gap-gutter-lg"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                      <h2
                        id="primary-wallet-title"
                        className="font-mono text-title-md font-bold text-foreground"
                      >
                        Carteira principal
                      </h2>
                      <button
                        type="button"
                        onClick={openSecondary}
                        className="font-mono text-label-lg font-medium text-accent transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        Adicionar
                      </button>
                    </div>

                    <PrimaryWalletForm
                      key={primary?.id ?? 'new-primary'}
                      wallet={primary}
                    />
                  </section>

                  <SecondaryWalletSection
                    primary={primary}
                    secondary={secondary}
                    open={secondaryOpen}
                    onOpenChange={setSecondaryOpen}
                  />
                </>
              )
            })()
          )}
        </div>
      </AccountLayout>
    </div>
  )
}

import { ErrorState } from '@/components/shared/error-state'
import { Skeleton } from '@/components/shared/skeleton'
import { AccountLayout } from '@/features/account/components/account-layout'
import { AccountTabs } from '@/features/account/components/account-tabs'
import type { ApiError } from '@/shared/contracts/common'
import { useProfile } from '../hooks/use-profile'
import { ProfileForm } from './profile-form'

function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="grid gap-gutter-lg md:grid-cols-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="space-y-gutter-sm">
            <Skeleton className="h-4 w-32 rounded-control" />
            <Skeleton className="h-control w-full rounded-control" />
          </div>
        ))}
      </div>
      <div className="max-w-md space-y-gutter-md border-t border-outline pt-gutter-lg">
        <Skeleton className="h-5 w-36 rounded-control" />
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="space-y-gutter-sm">
            <Skeleton className="h-4 w-28 rounded-control" />
            <Skeleton className="h-control w-full rounded-control" />
          </div>
        ))}
      </div>
      <Skeleton className="h-control w-control-save rounded-control" />
    </div>
  )
}

export function ProfilePage() {
  const profileQuery = useProfile()

  return (
    <div className="space-y-gutter-lg">
      <AccountTabs active="profile" />
      <AccountLayout active="profile">
        <div className="flex flex-col gap-gutter-xl">
          <header className="border-b border-outline pb-gutter-sm">
            <h1 className="font-mono text-headline-md font-bold text-foreground">
              Perfil do colecionador
            </h1>
            <p className="mt-gutter-xs font-mono text-body-sm text-text-secondary">
              Atualize seus dados públicos, avatar e credenciais de acesso.
            </p>
          </header>

          {profileQuery.isPending ? (
            <ProfileSkeleton />
          ) : profileQuery.isError ? (
            <ErrorState
              title="Não foi possível carregar seu perfil."
              description={
                (profileQuery.error as Partial<ApiError> | null)?.message ??
                'Verifique sua conexão e tente novamente.'
              }
              onRetry={() => void profileQuery.refetch()}
            />
          ) : (
            <ProfileForm profile={profileQuery.data} />
          )}
        </div>
      </AccountLayout>
    </div>
  )
}

import type { ReactNode } from 'react'
import { AccountSidebar, type AccountSection } from './account-sidebar'

interface AccountLayoutProps {
  active: AccountSection
  children: ReactNode
}

export function AccountLayout({ active, children }: AccountLayoutProps) {
  return (
    <div className="grid gap-gutter-lg lg:grid-cols-[var(--spacing-account-sidebar)_minmax(0,1fr)] lg:items-start">
      <AccountSidebar active={active} />
      <div className="min-w-0 rounded-md border border-outline bg-card p-gutter-lg md:p-gutter-xl">
        {children}
      </div>
    </div>
  )
}

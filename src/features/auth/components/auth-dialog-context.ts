import { createContext, useContext } from 'react'

export type AuthDialogTab = 'login' | 'signup'

export interface AuthDialogContextValue {
  open: (tab?: AuthDialogTab) => void
  close: () => void
}

export const AuthDialogContext = createContext<AuthDialogContextValue | null>(
  null,
)

export function useAuthDialog() {
  const context = useContext(AuthDialogContext)
  if (!context) {
    throw new Error('useAuthDialog must be used within AuthDialogProvider')
  }
  return context
}

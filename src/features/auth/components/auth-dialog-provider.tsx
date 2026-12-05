import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AuthDialog } from './auth-dialog'
import {
  AuthDialogContext,
  type AuthDialogTab,
} from './auth-dialog-context'

export function AuthDialogProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [tab, setTab] = useState<AuthDialogTab>('signup')
  const triggerRef = useRef<HTMLElement | null>(null)

  const open = useCallback((nextTab: AuthDialogTab = 'signup') => {
    if (document.activeElement instanceof HTMLElement) {
      triggerRef.current = document.activeElement
    }
    setTab(nextTab)
    setIsOpen(true)
  }, [])

  const close = useCallback(() => {
    setIsOpen(false)
  }, [])

  useEffect(() => {
    if (isOpen) return
    const trigger = triggerRef.current
    if (trigger?.isConnected) trigger.focus()
  }, [isOpen])

  const value = useMemo(() => ({ open, close }), [open, close])

  return (
    <AuthDialogContext.Provider value={value}>
      {children}
      <AuthDialog
        open={isOpen}
        tab={tab}
        onTabChange={setTab}
        onClose={close}
      />
    </AuthDialogContext.Provider>
  )
}

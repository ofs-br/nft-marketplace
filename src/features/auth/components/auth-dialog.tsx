import { X } from 'lucide-react'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { cn } from '@/shared/lib/utils'
import type { AuthDialogTab } from './auth-dialog-context'
import { LoginPanel } from './login-panel'
import { SignupPanel } from './signup-panel'

interface AuthDialogProps {
  open: boolean
  tab: AuthDialogTab
  onTabChange: (tab: AuthDialogTab) => void
  onClose: () => void
}

export function AuthDialog({
  open,
  tab,
  onTabChange,
  onClose,
}: AuthDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
    >
      <DialogContent
        showCloseButton={false}
        className={cn(
          'flex max-h-[calc(100dvh-var(--spacing-gutter-xl))] w-[calc(100%-var(--spacing-gutter-xl))] max-w-auth flex-col gap-0 overflow-hidden rounded-md border-0 bg-card p-0 shadow-2xl',
          tab === 'signup'
            ? 'sm:min-h-auth-dialog-signup'
            : 'sm:min-h-auth-dialog-login',
        )}
      >
        <DialogTitle className="sr-only">Acessar sua conta</DialogTitle>
        <DialogDescription className="sr-only">
          Escolha entrar na sua conta ou criar um novo cadastro.
        </DialogDescription>

        <DialogClose className="absolute right-0.5 top-0.5 z-10 flex h-control w-control items-center justify-center rounded-sm text-primary transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <X size={18} strokeWidth={2} aria-hidden="true" />
          <span className="sr-only">Fechar</span>
        </DialogClose>

        <Tabs
          value={tab}
          onValueChange={(value) => onTabChange(value as AuthDialogTab)}
          className="flex min-h-0 flex-auto flex-col gap-0"
        >
          <div className="flex shrink-0 justify-center px-6 pt-12 sm:px-12">
            <TabsList
              variant="line"
              className="h-auto gap-2 p-0 group-data-[orientation=horizontal]/tabs:h-auto"
            >
              <TabsTrigger
                value="login"
                className="h-auto rounded-none border-0 p-0 font-mono text-tab font-medium text-foreground hover:text-accent data-[state=active]:text-accent"
              >
                Entrar
              </TabsTrigger>
              <span
                aria-hidden="true"
                className="h-icon-xs w-px self-center bg-accent"
              />
              <TabsTrigger
                value="signup"
                className="h-auto rounded-none border-0 p-0 font-mono text-tab font-medium text-foreground hover:text-accent data-[state=active]:text-accent"
              >
                Criar conta
              </TabsTrigger>
            </TabsList>
          </div>

          <div
            data-slot="auth-dialog-body"
            className="min-h-0 flex-auto overflow-y-auto pb-10"
          >
            <TabsContent value="signup" className="mt-10">
              <SignupPanel onSuccess={onClose} />
            </TabsContent>
            <TabsContent value="login" className="mt-10">
              <LoginPanel onSuccess={onClose} />
            </TabsContent>
          </div>
        </Tabs>

        <div aria-hidden="true" className="h-auth-footer w-full shrink-0 bg-primary" />
      </DialogContent>
    </Dialog>
  )
}

import { cn } from '@/shared/lib/utils'
import { LoginForm } from './login-form'
import { SocialAuthButtons } from './social-auth-buttons'

interface LoginPanelProps {
  className?: string
  onSuccess?: () => void
}

export function LoginPanel({ className, onSuccess }: LoginPanelProps) {
  return (
    <div className={cn('flex flex-col', className)}>
      <p className="px-5 text-center font-mono text-meta text-foreground sm:px-12">
        Entre para gerenciar sua carteira, coleção e perfil de criador.
      </p>
      <LoginForm className="mt-6 px-5 sm:px-20" onSuccess={onSuccess} />
      <SocialAuthButtons className="mt-4" />
    </div>
  )
}

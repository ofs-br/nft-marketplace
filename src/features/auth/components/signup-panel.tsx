import { cn } from '@/shared/lib/utils'
import { SignupForm } from './signup-form'
import { SocialAuthButtons } from './social-auth-buttons'

interface SignupPanelProps {
  className?: string
  onSuccess?: () => void
}

export function SignupPanel({ className, onSuccess }: SignupPanelProps) {
  return (
    <div className={cn('flex flex-col', className)}>
      <p className="px-5 text-center font-mono text-meta text-foreground sm:px-12">
        Crie seu perfil de colecionador e conecte uma carteira quando quiser.
      </p>
      <SignupForm
        className="mt-6 px-5 sm:px-20"
        onSuccess={onSuccess}
      />
      <SocialAuthButtons className="mt-6" />
    </div>
  )
}

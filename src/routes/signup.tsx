import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useAuthDialog } from '@/features/auth/components/auth-dialog-context'
import { SignupPanel } from '@/features/auth/components/signup-panel'

export const Route = createFileRoute('/signup')({
  component: SignupPage,
})

function SignupPage() {
  const navigate = useNavigate()
  const authDialog = useAuthDialog()

  const handleSuccess = () => {
    void navigate({ to: '/', search: { page: 1 } })
  }

  return (
    <section
      aria-labelledby="signup-title"
      className="mx-auto w-full max-w-auth overflow-hidden rounded-md bg-card"
    >
      <div className="px-5 pt-10 text-center sm:px-12">
        <h1
          id="signup-title"
          className="font-mono text-headline-sm font-medium text-foreground"
        >
          Criar conta
        </h1>
        <p className="mt-2 font-mono text-label-sm text-text-secondary">
          Já tem uma conta?{' '}
          <button
            type="button"
            onClick={() => authDialog.open('login')}
            className="rounded-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Entrar
          </button>
        </p>
      </div>

      <SignupPanel className="mt-6 pb-10" onSuccess={handleSuccess} />
      <div aria-hidden="true" className="h-auth-footer w-full bg-primary" />
    </section>
  )
}

import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { z } from 'zod'
import { LoginPanel } from '@/features/auth/components/login-panel'
import { getSafeInternalRedirect } from '@/shared/lib/guards'
import { isMobileViewport } from '@/shared/lib/viewport'

const loginSearchSchema = z.object({
  redirect: z.string().optional(),
})

export const Route = createFileRoute('/login')({
  validateSearch: (search) => loginSearchSchema.parse(search),
  component: LoginPage,
})

function LoginPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const redirect = getSafeInternalRedirect(search.redirect, '/')

  const handleSuccess = () => {
    const destination = isMobileViewport() ? '/' : redirect
    void navigate({ href: destination })
  }

  return (
    <section
      aria-labelledby="login-title"
      className="mx-auto w-full max-w-auth overflow-hidden rounded-md bg-card"
    >
      <div className="px-5 pt-10 text-center sm:px-12">
        <h1
          id="login-title"
          className="font-mono text-headline-sm font-medium text-foreground"
        >
          Entrar
        </h1>
        <p className="mt-2 font-mono text-label-sm text-text-secondary">
          Não tem uma conta?{' '}
          <Link
            to="/signup"
            className="rounded-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Criar conta
          </Link>
        </p>
      </div>

      <LoginPanel className="mt-6 pb-10" onSuccess={handleSuccess} />
      <div aria-hidden="true" className="h-auth-footer w-full bg-primary" />
    </section>
  )
}

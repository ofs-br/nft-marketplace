import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { getSafeInternalRedirect } from '@/shared/lib/guards'

const loginSearchSchema = z.object({
  redirect: z.string().optional(),
})

export const Route = createFileRoute('/login')({
  validateSearch: (search) => loginSearchSchema.parse(search),
  component: LoginPage,
})

function LoginPage() {
  const search = Route.useSearch()
  const redirect = getSafeInternalRedirect(search.redirect, '/')
  return (
    <section className="space-y-3">
      <h1 className="text-headline-sm font-semibold">Login</h1>
      <p className="text-muted-foreground">Login scaffold. Session, validation, and redirect-back flow will be implemented.</p>
      <p className="text-label-sm text-muted-foreground">Safe redirect target: {redirect}</p>
    </section>
  )
}

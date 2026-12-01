import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">Login</h1>
      <p className="text-muted-foreground">Login scaffold. Session, validation, and redirect-back flow will be implemented.</p>
    </section>
  )
}

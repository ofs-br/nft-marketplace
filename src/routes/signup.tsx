import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/signup')({
  component: SignupPage,
})

function SignupPage() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">Sign up</h1>
      <p className="text-muted-foreground">Signup scaffold. Validation and conflict handling will be implemented.</p>
    </section>
  )
}

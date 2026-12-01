import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/profile')({
  component: ProfilePage,
})

function ProfilePage() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <p className="text-muted-foreground">Protected profile scaffold. Will support data/avatar/password editing with API validation and mobile layout.</p>
    </section>
  )
}

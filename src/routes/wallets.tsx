import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/wallets')({
  component: WalletsPage,
})

function WalletsPage() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">Wallets</h1>
      <p className="text-muted-foreground">Protected wallets scaffold. Will support primary/secondary wallet create/edit and network selection in checkout.</p>
    </section>
  )
}

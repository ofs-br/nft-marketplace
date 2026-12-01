import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/checkout')({
  component: CheckoutPage,
})

function CheckoutPage() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">Checkout</h1>
      <p className="text-muted-foreground">Protected checkout scaffold. Auth guard, quote revalidation, idempotent order submit, and wallet simulation will be implemented.</p>
    </section>
  )
}

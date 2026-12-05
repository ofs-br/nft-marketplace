import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/cart')({
  component: CartPage,
})

function CartPage() {
  return (
    <section className="space-y-3">
      <h1 className="text-headline-sm font-semibold">Cart</h1>
      <p className="text-muted-foreground">Cart scaffold. Will include item editing, coupon, summary, persistence, and realtime updates.</p>
    </section>
  )
}

import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/orders/$orderId')({
  component: OrderPage,
})

function OrderPage() {
  const { orderId } = Route.useParams()
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">Order Confirmation</h1>
      <p className="text-muted-foreground">Order {orderId} scaffold. Will render pending/confirmed/refused states and immutable receipt snapshot.</p>
    </section>
  )
}

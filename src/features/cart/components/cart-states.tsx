import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/empty-state'
import { Skeleton } from '@/components/shared/skeleton'

export function CartPageSkeleton() {
  return (
    <div className="mx-auto max-w-kurio px-6 py-10 lg:px-0" aria-busy="true" aria-label="Carregando carrinho">
      <h1 className="text-headline-sm font-semibold">Carrinho</h1>
      <Skeleton className="mt-2 h-5 w-56 rounded-sm" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_var(--spacing-cart-summary)]">
        <div className="space-y-4">
          <Skeleton className="h-10 w-full rounded-sm" />
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-cart-line rounded-sm" />
          ))}
        </div>
        <Skeleton className="h-cart-summary rounded-sm" />
      </div>
    </div>
  )
}

export function CartEmpty() {
  return (
    <div className="mx-auto max-w-kurio px-6 py-10 lg:px-0">
      <h1 className="text-headline-sm font-semibold">Carrinho</h1>
      <EmptyState
        title="Seu carrinho está vazio."
        description="Explore o mercado e adicione NFTs para cotar e finalizar sua compra."
        action={
          <Button asChild className="mt-4">
            <Link to="/" search={{ page: 1 }} hash="catalogo">Continuar explorando</Link>
          </Button>
        }
      />
    </div>
  )
}

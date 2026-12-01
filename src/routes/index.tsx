import { createFileRoute } from '@tanstack/react-router'
import { catalogSearchSchema } from '@/shared/contracts/catalog'

export const Route = createFileRoute('/')({
  validateSearch: (search) => catalogSearchSchema.parse(search),
  component: HomePage,
})

function HomePage() {
  const search = Route.useSearch()
  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-bold">Discover NFTs</h1>
      <p className="text-muted-foreground">Boilerplate foundation ready. Catalog URL state is typed and persists on refresh/history.</p>
      <pre className="rounded-md bg-muted p-4 text-xs" aria-label="Current catalog search state">{JSON.stringify(search, null, 2)}</pre>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton-shimmer h-48 rounded-lg" />
        ))}
      </div>
    </section>
  )
}

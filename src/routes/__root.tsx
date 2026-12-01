import { Link, Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import type { RouterAppContext } from '@/app/router'

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootLayout,
  notFoundComponent: NotFound,
  errorComponent: RouteError,
})

function RootLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-black">
        Skip to content
      </a>
      <header className="border-b">
        <nav className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-4" aria-label="Main">
          <Link to="/" search={{ page: 1 }} className="font-semibold">NFT Marketplace</Link>
          <Link to="/cart" className="text-sm text-muted-foreground">Cart</Link>
          <Link to="/login" className="text-sm text-muted-foreground">Login</Link>
        </nav>
      </header>
      <main id="main-content" className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}

function NotFound() {
  return (
    <section aria-labelledby="not-found-title" className="space-y-2">
      <h1 id="not-found-title" className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground">The page you requested does not exist.</p>
      <Link to="/" search={{ page: 1 }} className="text-primary underline">Go home</Link>
    </section>
  )
}

function RouteError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : 'Unexpected error'
  return (
    <section aria-labelledby="route-error-title" className="space-y-2" role="alert">
      <h1 id="route-error-title" className="text-2xl font-semibold">Something went wrong</h1>
      <p className="text-muted-foreground">{message}</p>
      <Link to="/" search={{ page: 1 }} className="text-primary underline">Go home</Link>
    </section>
  )
}

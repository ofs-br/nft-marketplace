import {
  Link,
  Outlet,
  createRootRouteWithContext,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { Header, type HeaderNavItem } from "@/app/components/header";
import type { RouterAppContext } from "@/app/router";
import { RealtimeLifecycle } from "@/app/realtime-lifecycle";
import { SessionExpiryBridge } from "@/app/session-expiry-bridge";
import { useAuthDialog } from "@/features/auth/components/auth-dialog-context";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { useLogout } from "@/features/auth/hooks/use-logout";

const headerNavItems: HeaderNavItem[] = [
  { id: "home", label: "Início", href: "/?page=1" },
  { id: "market", label: "Mercado", href: "/?page=1#catalogo" },
  { id: "collections", label: "Criadores", href: "/?page=1#colecoes" },
  { id: "journal", label: "Aprenda", href: "/?page=1#diario" },
];

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootLayout,
  notFoundComponent: NotFound,
  errorComponent: RouteError,
});

function RootLayout() {
  const navigate = useNavigate();
  const authDialog = useAuthDialog();
  const { isAuthenticated } = useAuthSession();
  const logout = useLogout();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const activeItem = pathname === "/" ? "home" : undefined;
  const homeRoute = pathname === "/";

  const handleAuthClick = () => {
    if (isAuthenticated) {
      logout.mutate();
      return;
    }
    authDialog.open("login");
  };

  return (
    <>
      <SessionExpiryBridge />
      <RealtimeLifecycle />
      <div className={homeRoute ? "hidden lg:block" : undefined}>
        <Header
          navItems={headerNavItems}
          activeItem={activeItem}
          isAuthenticated={isAuthenticated}
          onSearch={() => navigate({ to: "/", search: { page: 1 } })}
          onCartClick={() => navigate({ to: "/cart" })}
          onAuthClick={handleAuthClick}
        />
      </div>
      <main
        id="main-content"
        className={homeRoute ? "mx-auto w-full max-w-kurio px-page-margin py-gutter-xl max-lg:px-4 max-lg:py-4" : "mx-auto w-full max-w-kurio px-page-margin py-gutter-xl"}
      >
        <Outlet />
      </main>
    </>
  );
}

function NotFound() {
  return (
    <section aria-labelledby="not-found-title" className="space-y-2">
      <h1 id="not-found-title" className="text-headline-sm font-semibold">
        Page not found
      </h1>
      <p className="text-muted-foreground">
        The page you requested does not exist.
      </p>
      <Link to="/" search={{ page: 1 }} className="text-primary underline">
        Go home
      </Link>
    </section>
  );
}

function RouteError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  return (
    <section
      aria-labelledby="route-error-title"
      className="space-y-2"
      role="alert"
    >
      <h1 id="route-error-title" className="text-headline-sm font-semibold">
        Something went wrong
      </h1>
      <p className="text-muted-foreground">{message}</p>
      <Link to="/" search={{ page: 1 }} className="text-primary underline">
        Go home
      </Link>
    </section>
  );
}

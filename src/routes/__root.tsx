import {
  Link,
  Outlet,
  createRootRouteWithContext,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { useState } from "react";
import { Header, type HeaderLinkTarget, type HeaderNavItem } from "@/app/components/header";
import { ConfirmDialog } from "@/components/shared/confirm";
import { Footer } from "@/components/shared/footer";
import type { RouterAppContext } from "@/app/router";
import { RealtimeLifecycle } from "@/app/realtime-lifecycle";
import { SessionExpiryBridge } from "@/app/session-expiry-bridge";
import { scrollToCatalog, scrollToTop } from "@/app/lib/scroll";
import { useCartCount } from "@/app/hooks/use-cart-count";
import { useAuthDialog } from "@/features/auth/components/auth-dialog-context";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { useLogout } from "@/features/auth/hooks/use-logout";

/**
 * Every item maps to a real route or to a section that exists on the home
 * page. The Pencil reference's "Criadores"/"Aprenda" entries had no target in
 * the app yet, so the shell points at real destinations instead of anchors
 * that would never scroll (see docs/architecture.md — PR1).
 */
const headerNavItems: HeaderNavItem[] = [
  { id: "home", label: "Início", href: "/?page=1" },
  { id: "market", label: "Mercado", href: "/?page=1#catalogo" },
  { id: "cart", label: "Carrinho", href: "/cart" },
  { id: "profile", label: "Perfil", href: "/profile" },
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
  const cartCount = useCartCount();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const activeItem =
    pathname === "/"
      ? "home"
      : pathname === "/cart"
        ? "cart"
        : pathname === "/checkout"
          ? "market"
          : pathname === "/profile" || pathname === "/wallets"
            ? "profile"
            : undefined;
  const homeRoute = pathname === "/";
  // Home, NFT detail and checkout have their own mobile composition (search
  // bar / hero / screen header), so the desktop header is the only shell they
  // need on large screens.
  const headerDesktopOnly =
    homeRoute || pathname.startsWith("/nfts/") || pathname === "/checkout";

  const handleAuthClick = () => {
    if (isAuthenticated) {
      setLogoutConfirmOpen(true);
      return;
    }
    authDialog.open("login");
  };

  const handleSearch = (q: string) => {
    void navigate({
      to: "/",
      search: (previous) => ({
        ...(pathname === "/" ? previous : {}),
        q: q || undefined,
        page: 1,
      }),
    }).then(() => {
      // Scroll after the transition, when the catalog section is mounted.
      requestAnimationFrame(() => scrollToCatalog());
    });
  };

  const handleNavigate = (target: HeaderLinkTarget) => {
    // The catalog anchor only exists on the home route, and the desktop and
    // mobile shells stay mounted (CSS toggles them), so scroll to whichever
    // section is visible instead of relying on native hash handling.
    if (target.href.includes("#catalogo")) {
      if (pathname === "/") {
        scrollToCatalog();
      } else {
        void navigate({ to: "/", search: { page: 1 } }).then(() => {
          requestAnimationFrame(() => scrollToCatalog());
        });
      }
      return;
    }
    void navigate({ href: target.href }).then(() => {
      if (target.href === "/" || target.href === "/?page=1") scrollToTop();
    });
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-gutter-sm focus:left-gutter-sm focus:z-50 focus:rounded-control focus:bg-card focus:px-gutter-md focus:py-gutter-sm focus:text-foreground focus:outline-2 focus:outline-offset-2 focus:outline-primary"
      >
        Pular para o conteúdo
      </a>
      <SessionExpiryBridge />
      <RealtimeLifecycle />
      <div className={headerDesktopOnly ? "hidden lg:block" : undefined}>
        <Header
          navItems={headerNavItems}
          activeItem={activeItem}
          cartCount={cartCount}
          isAuthenticated={isAuthenticated}
          onSearch={handleSearch}
          onAuthClick={handleAuthClick}
          onNavigate={handleNavigate}
        />
      </div>
      <main
        id="main-content"
        tabIndex={-1}
        className={homeRoute ? "mx-auto w-full max-w-kurio px-page-margin py-gutter-xl max-lg:px-4 max-lg:py-4" : "mx-auto w-full max-w-kurio px-page-margin py-gutter-xl"}
      >
        <Outlet />
      </main>

      <Footer />

      <ConfirmDialog
        open={logoutConfirmOpen}
        onOpenChange={setLogoutConfirmOpen}
        title="Sair da sua conta?"
        description="Você precisará entrar novamente para acessar sua carteira, favoritos e perfil."
        confirmLabel="Sair"
        cancelLabel="Cancelar"
        busy={logout.isPending}
        onConfirm={() => {
          logout.mutate();
          setLogoutConfirmOpen(false);
        }}
      />
    </>
  );
}

function NotFound() {
  return (
    <section aria-labelledby="not-found-title" className="space-y-2">
      <h1 id="not-found-title" className="text-headline-sm font-semibold">
        Página não encontrada
      </h1>
      <p className="text-muted-foreground">
        A página que você procura não existe.
      </p>
      <Link to="/" search={{ page: 1 }} className="text-primary underline">
        Voltar ao início
      </Link>
    </section>
  );
}

function RouteError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : "Erro inesperado";
  return (
    <section
      aria-labelledby="route-error-title"
      className="space-y-2"
      role="alert"
    >
      <h1 id="route-error-title" className="text-headline-sm font-semibold">
        Algo deu errado
      </h1>
      <p className="text-muted-foreground">{message}</p>
      <Link to="/" search={{ page: 1 }} className="text-primary underline">
        Voltar ao início
      </Link>
    </section>
  );
}

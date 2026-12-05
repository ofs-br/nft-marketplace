import { useEffect, useState } from "react";
import { LogIn, LogOut, Menu, Search, ShoppingCart, X } from "lucide-react";
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

export interface HeaderNavItem {
  id: string;
  label: string;
  href: string;
}

export interface HeaderProps {
  navItems: readonly HeaderNavItem[];
  activeItem?: string;
  cartCount?: number;
  isAuthenticated?: boolean;
  brandHref?: string;
  onSearch?: () => void;
  onCartClick?: () => void;
  onAuthClick?: () => void;
  onNavigate?: (item: HeaderNavItem) => void;
}

function NavigationItems({
  items,
  activeItem,
  onNavigate,
  onSelect,
}: {
  items: readonly HeaderNavItem[];
  activeItem?: string;
  onNavigate?: (item: HeaderNavItem) => void;
  onSelect?: () => void;
}) {
  return (
    <>
      {items.map((item) => {
        const active = item.id === activeItem;
        return (
          <Text
            key={item.id}
            asChild
            variant={active ? "label-lg" : "label-md"}
            tone={active ? "primary" : "secondary"}
          >
            <a
              href={item.href}
              className={`border-b-2 pb-1 transition-colors duration-state-change ease-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                active
                  ? "border-primary"
                  : "border-transparent hover:text-foreground"
              }`}
              aria-current={active ? "page" : undefined}
              onClick={() => {
                onNavigate?.(item);
                onSelect?.();
              }}
            >
              {item.label}
            </a>
          </Text>
        );
      })}
    </>
  );
}

export function Header({
  navItems,
  activeItem,
  cartCount = 0,
  isAuthenticated = false,
  brandHref = "/",
  onSearch,
  onCartClick,
  onAuthClick,
  onNavigate,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const cartLabel = "Cart";
  const AuthIcon = isAuthenticated ? LogOut : LogIn;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-outline bg-background">
      <div className="mx-auto flex h-header max-w-kurio items-center justify-between gap-gutter-lg px-page-margin">
        <Text asChild variant="title-lg">
          <a
            href={brandHref}
            className="flex items-center gap-gutter-sm rounded-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-label="KURIO início"
          >
            {/* <span className="inline-block h-icon-2xs w-icon-2xs rounded-full bg-primary" aria-hidden="true" /> */}
            <span className="tracking-tight">KURIO</span>
          </a>
        </Text>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-gutter-xl md:flex"
        >
          <NavigationItems
            items={navItems}
            activeItem={activeItem}
            onNavigate={onNavigate}
          />
        </nav>

        <div className="flex items-center gap-gutter-sm">
          <Button
            variant="icon"
            size="icon"
            type="button"
            aria-label="Buscar no mercado"
            onClick={onSearch}
          >
            <Search size={20} strokeWidth={1.6} aria-hidden="true" />
          </Button>

          <Button asChild variant="icon" size="icon" className="relative">
            <a
              href="/cart"
              aria-label={cartLabel}
              aria-describedby={cartCount > 0 ? "kurio-cart-count" : undefined}
              onClick={onCartClick}
            >
              <ShoppingCart size={20} strokeWidth={1.6} aria-hidden="true" />
              {cartCount > 0 ? (
                <span
                  className="absolute -right-1.5 -top-1.5 flex h-icon-sm w-icon-sm items-center justify-center rounded-full bg-primary font-sans text-label-sm font-semibold text-primary-foreground tabular-nums"
                  aria-hidden="true"
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </a>
          </Button>
          {cartCount > 0 ? (
            <span id="kurio-cart-count" className="sr-only">
              {`Abrir carrinho de NFTs (${cartCount} itens)`}
            </span>
          ) : null}

          <Button variant="with-icon" type="button" onClick={onAuthClick}>
            <AuthIcon size={20} strokeWidth={1.8} aria-hidden="true" />
            <span>{isAuthenticated ? "Sair" : "Entrar"}</span>
          </Button>

          <Button
            variant="icon"
            size="icon"
            type="button"
            className="md:hidden"
            aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="kurio-mobile-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? (
              <X size={20} strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={1.6} aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <div
          id="kurio-mobile-navigation"
          className="border-t border-outline bg-background px-page-margin py-gutter-md md:hidden"
        >
          <nav
            aria-label="Navegação mobile"
            className="flex flex-col gap-gutter-md"
          >
            <NavigationItems
              items={navItems}
              activeItem={activeItem}
              onNavigate={onNavigate}
              onSelect={() => setMobileMenuOpen(false)}
            />
          </nav>
        </div>
      ) : null}
    </header>
  );
}

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import { LogIn, LogOut, Menu, Search, ShoppingCart, X } from "lucide-react";
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

export interface HeaderNavItem {
  id: string;
  label: string;
  href: string;
}

export interface HeaderLinkTarget {
  id: string;
  href: string;
}

export interface HeaderProps {
  navItems: readonly HeaderNavItem[];
  activeItem?: string;
  cartCount?: number;
  isAuthenticated?: boolean;
  brandHref?: string;
  /** Submits a catalog query; the shell routes it to the catalog URL. */
  onSearch?: (query: string) => void;
  onAuthClick?: () => void;
  /**
   * Called instead of the browser default navigation so the shell can keep
   * everything inside the router. Anchors keep their real `href`, so links
   * still work when the callback is absent.
   */
  onNavigate?: (target: HeaderLinkTarget) => void;
}

function NavigationItems({
  items,
  activeItem,
  onNavigate,
  onSelect,
}: {
  items: readonly HeaderNavItem[];
  activeItem?: string;
  onNavigate?: (target: HeaderLinkTarget) => void;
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
              onClick={(event) => handleLinkClick(event, item, onNavigate, onSelect)}
            >
              {item.label}
            </a>
          </Text>
        );
      })}
    </>
  );
}

function handleLinkClick(
  event: MouseEvent<HTMLAnchorElement>,
  target: HeaderLinkTarget,
  onNavigate?: (target: HeaderLinkTarget) => void,
  onSelect?: () => void,
) {
  if (onNavigate) {
    event.preventDefault();
    onNavigate(target);
  }
  onSelect?.();
}

export function Header({
  navItems,
  activeItem,
  cartCount = 0,
  isAuthenticated = false,
  brandHref = "/",
  onSearch,
  onAuthClick,
  onNavigate,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchQuery.trim();
    closeSearch();
    onSearch?.(query);
  };

  const AuthIcon = isAuthenticated ? LogOut : LogIn;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-outline bg-background">
      <div className="mx-auto flex h-header max-w-kurio items-center justify-between gap-gutter-lg px-page-margin">
        <Text asChild variant="title-lg">
          <a
            href={brandHref}
            className="flex items-center gap-gutter-sm rounded-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-label="KURIO início"
            onClick={(event) =>
              handleLinkClick(event, { id: "brand", href: brandHref }, onNavigate)
            }
          >
            <span className="tracking-tight">KURIO</span>
          </a>
        </Text>

        <nav
          aria-label="Navegação principal"
          className={`items-center gap-gutter-xl ${searchOpen ? "hidden" : "hidden md:flex"}`}
        >
          <NavigationItems
            items={navItems}
            activeItem={activeItem}
            onNavigate={onNavigate}
          />
        </nav>

        <div className="flex items-center gap-gutter-sm">
          {searchOpen ? (
            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className="hidden md:flex md:items-center md:gap-2"
            >
              <label className="flex h-control min-w-0 items-center gap-2 rounded-control border border-outline bg-surface-card px-3">
                <Search
                  size={16}
                  className="shrink-0 text-secondary"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") closeSearch();
                  }}
                  aria-label="Buscar no catálogo"
                  placeholder="Buscar no catálogo"
                  className="w-header-search min-w-0 bg-transparent font-mono text-body-sm text-foreground outline-none placeholder:text-secondary"
                />
              </label>
              <Button
                type="button"
                variant="icon"
                size="icon"
                aria-label="Fechar busca"
                onClick={closeSearch}
              >
                <X size={16} strokeWidth={1.6} aria-hidden="true" />
              </Button>
            </form>
          ) : (
            <Button
              type="button"
              variant="icon"
              size="icon"
              aria-label="Buscar no mercado"
              className="hidden md:inline-flex"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={20} strokeWidth={1.6} aria-hidden="true" />
            </Button>
          )}

          <Button asChild variant="icon" size="icon" className="relative">
            <a
              href="/cart"
              aria-label="Carrinho"
              aria-describedby={cartCount > 0 ? "kurio-cart-count" : undefined}
              onClick={(event) =>
                handleLinkClick(event, { id: "cart", href: "/cart" }, onNavigate)
              }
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

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Heart,
  Home,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";
import heroImage from "@/assets/hero.png";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import type {
  CatalogSearch,
  CatalogSort,
  NftSummary,
} from "@/shared/contracts/catalog";
import { useCatalog } from "@/app/hooks/use-catalog";
import { nftImage } from "@/app/lib/nft-images";
import { CatalogFilters } from "@/features/catalog/components/catalog-filters";
import { CatalogTabs } from "@/features/catalog/components/catalog-tabs";
import {
  DesktopCatalog,
  MobileCatalog,
} from "@/features/catalog/components/catalog-section";
import { useAuthDialog } from "@/features/auth/components/auth-dialog-context";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";

export function DesktopHome({ search }: { search: CatalogSearch }) {
  return (
    <div className="hidden space-y-10 lg:block">
      <DesktopHero />
      <DesktopCatalog search={search} />
    </div>
  );
}

export function MobileHome({ search }: { search: CatalogSearch }) {
  const navigate = useNavigate({ from: "/" });
  const { facets } = useCatalog(search);
  const [query, setQuery] = useState(search.q ?? "");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const updateSearch = (patch: Partial<CatalogSearch>) =>
    void navigate({
      search: (previous) => ({ ...previous, ...patch, page: 1 }),
      resetScroll: false,
    });
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateSearch({ q: query.trim() || undefined });
  };
  const changeTab = (sort?: CatalogSort) => updateSearch({ sort });
  const clear = () =>
    updateSearch({
      q: undefined,
      categories: undefined,
      collections: undefined,
      networks: undefined,
      status: undefined,
      priceMin: undefined,
      priceMax: undefined,
      sort: undefined,
    });

  return (
    <div className="mx-auto max-w-mobile space-y-4 px-6 pb-32 pt-10 lg:hidden">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2"
        role="search"
      >
        <label className="flex h-control-lg min-w-0 flex-1 items-center gap-2 rounded-search bg-card px-3">
          <Search
            size={20}
            className="shrink-0 text-secondary"
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 bg-transparent font-mono text-body-sm font-bold text-foreground outline-none placeholder:text-secondary"
            placeholder="Explorar coleções"
            aria-label="Explorar coleções"
          />
        </label>
        <Button
          type="button"
          aria-label="Abrir filtros"
          onClick={() => setFiltersOpen(true)}
          className="h-control-lg w-control-lg shrink-0 rounded-search-button bg-primary p-0 text-primary-foreground hover:bg-accent"
        >
          <SlidersHorizontal size={20} aria-hidden="true" />
        </Button>
      </form>

      <MobileHero />
      <CatalogTabs sort={search.sort} onChange={changeTab} variant="mobile" />
      <MobileCatalog search={search} />
      <MobileBottomNav />

      {filtersOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-surface-deep/55"
            aria-label="Fechar filtros"
            onClick={() => setFiltersOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filtros do catálogo"
            className="absolute inset-x-0 bottom-0 max-h-sheet overflow-y-auto rounded-t-4xl bg-card px-6 pb-8 pt-5"
          >
            <div className="mb-5 flex items-center justify-between">
              <Text asChild variant="title-md">
                <h2>Filtros</h2>
              </Text>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-text-secondary"
                onClick={() => setFiltersOpen(false)}
              >
                Fechar
              </Button>
            </div>
            <CatalogFilters
              search={search}
              facets={facets.data}
              onChange={updateSearch}
              onClear={clear}
              variant="mobile"
            />
            <Button
              type="button"
              className="mt-6 w-full"
              onClick={() => setFiltersOpen(false)}
            >
              Ver resultados
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const FEATURED_IDS = ["nft_01", "nft_04", "nft_07"] as const;
const FEATURED_FALLBACK: Array<
  Pick<NftSummary, "id" | "name" | "imageUrl" | "destaque">
> = [
  {
    id: "nft_01",
    name: "Aurora Genesis",
    imageUrl: "/assets/mock/nft-01.svg",
    destaque: true,
  },
  {
    id: "nft_04",
    name: "Sage Nomad #009",
    imageUrl: "/assets/mock/nft-04.svg",
    destaque: true,
  },
  {
    id: "nft_07",
    name: "MetaBeast Cub",
    imageUrl: "/assets/mock/nft-07.svg",
    destaque: true,
  },
];

function DesktopHero() {
  const { catalog } = useCatalog({ page: 1, pageSize: 12 });
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);

  const featured = useMemo(() => {
    const items = (catalog.data?.items ?? []).filter(
      (item) =>
        item.destaque ||
        FEATURED_IDS.includes(item.id as (typeof FEATURED_IDS)[number]),
    );
    const ordered = FEATURED_IDS.map((id) =>
      items.find((item) => item.id === id),
    ).filter((item): item is NftSummary => Boolean(item));
    return ordered.length > 0 ? ordered : FEATURED_FALLBACK;
  }, [catalog.data?.items]);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelected(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  useEffect(() => {
    if (!api || featured.length <= 1) return;
    const id = window.setInterval(() => {
      api.scrollNext();
    }, 10000);
    return () => window.clearInterval(id);
  }, [api, featured.length]);

  const scrollToCatalog = () => {
    document
      .getElementById("catalogo")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="bg-transparent">
      <div className="flex min-h-hero items-center justify-between gap-27.5 pl-10">
        <div className="flex w-hero-copy max-w-full flex-col gap-11">
          <div className="flex flex-col gap-5">
            <p className="font-mono text-body-sm font-medium leading-hero-label tracking-hero-label text-foreground">
              Bem-vindo à Kurio
            </p>
            <h1 className="max-w-hero-copy font-mono text-hero-title font-bold uppercase text-foreground">
              SEJA DONO DO FUTURO
              <br />
              DA ARTE DIGITAL
            </h1>
            <p className="max-w-hero-description font-mono text-body-sm font-normal leading-hero-body text-text-secondary">
              Mergulhe no universo da arte digital com NFTs exclusivos, criados
              por artistas inovadores. Colecione, invista e faça parte da
              revolução artística no blockchain.
            </p>
          </div>

          <div className="flex flex-col gap-10">
            <button
              type="button"
              onClick={scrollToCatalog}
              className="inline-flex h-control w-hero-cta items-center justify-center rounded-cta bg-primary px-7 py-[10px] font-mono text-body-lg font-bold text-primary-foreground transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              EXPLORAR
            </button>

            <div
              className="flex w-full items-center justify-end gap-2 pr-1"
              aria-label="Seletores do carrossel"
            >
              {featured.map((slide, index) => {
                const active = index === selected;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`Ir para destaque ${index + 1}`}
                    aria-current={active ? "true" : undefined}
                    onClick={() => api?.scrollTo(index)}
                    className={cnDot(active)}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="h-hero w-hero shrink-0 overflow-hidden rounded-3xl bg-card">
          <Carousel
            setApi={setApi}
            opts={{ align: "start", loop: featured.length > 1 }}
            className="h-full w-full"
            aria-label="NFTs em destaque"
          >
            <CarouselContent className="ml-0 h-full">
              {featured.map((slide) => (
                <CarouselItem key={slide.id} className="h-hero pl-0">
                  <img
                    src={nftImage(slide.id, slide.imageUrl)}
                    alt={slide.name}
                    className="h-full w-full object-cover"
                    loading={slide.id === featured[0]?.id ? "eager" : "lazy"}
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>
      </div>
    </section>
  );
}

function cnDot(active: boolean) {
  return `h-icon-3xs w-icon-3xs rounded-full bg-primary transition-opacity ${active ? "opacity-100" : "opacity-35"}`;
}

function MobileHero() {
  return (
    <section className="relative min-h-hero-mobile overflow-hidden rounded-sm bg-surface-card p-4">
      <div className="relative z-10 max-w-hero-content">
        <Text variant="caption" tone="secondary">
          Bem-vindo à Kurio
        </Text>
        <Text asChild variant="title-md" className="mt-2 block leading-5">
          <h1>SEJA DONO DA CULTURA DIGITAL</h1>
        </Text>
        <Text variant="caption" tone="secondary" className="mt-2 block">
          Descubra NFTs selecionados de criadores do mundo todo.
        </Text>
        <a
          href="#catalogo"
          className="mt-3 inline-block font-mono text-overline font-bold text-primary"
        >
          EXPLORAR →
        </a>
      </div>
      <img
        src={heroImage}
        alt="Destaque do marketplace"
        className="absolute inset-y-0 right-0 w-hero-image object-cover"
      />
    </section>
  );
}

function MobileBottomNav() {
  const navigate = useNavigate({ from: "/" });
  const authDialog = useAuthDialog();
  const { isAuthenticated } = useAuthSession();

  const handleProfileClick = () => {
    if (isAuthenticated) {
      void navigate({ to: "/profile" });
      return;
    }
    authDialog.open("login");
  };

  return (
    <nav
      aria-label="Navegação inferior"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto flex h-nav max-w-bottom-nav items-center justify-around rounded-t-2xl bg-surface-raised px-5 text-primary shadow-2xl"
    >
      <Link
        to="/"
        search={{ page: 1 }}
        aria-label="Início"
        className="rounded-sm p-2"
      >
        <Home size={16} aria-hidden="true" />
      </Link>
      <button
        type="button"
        disabled
        aria-label="Favoritos indisponível"
        className="cursor-not-allowed p-2 text-text-muted"
      >
        <Heart size={16} aria-hidden="true" />
      </button>
      <Link to="/cart" aria-label="Carrinho" className="rounded-sm p-2">
        <ShoppingCart size={16} aria-hidden="true" />
      </Link>
      <button
        type="button"
        aria-label={isAuthenticated ? "Abrir perfil" : "Entrar ou criar conta"}
        onClick={handleProfileClick}
        className="rounded-sm p-2"
      >
        <UserRound size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}

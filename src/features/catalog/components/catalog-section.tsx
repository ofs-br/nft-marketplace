import { useNavigate } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/shared/skeleton";
import bannerImage from "@/assets/ntfs/NFT Artwork 02.png";
import type { CatalogSearch, CatalogSort } from "@/shared/contracts/catalog";
import { useCatalog } from "@/app/hooks/use-catalog";
import { useFavorites } from "@/app/hooks/use-favorites";
import { CatalogFilters } from "./catalog-filters";
import { CatalogTabs } from "./catalog-tabs";
import { NftCard } from "./nft-card";

const sortOptions: Array<{ value: CatalogSort | "default"; label: string }> = [
  { value: "default", label: "Listados recentemente" },
  { value: "recent", label: "Mais recentes" },
  { value: "popular", label: "Em alta" },
  { value: "price_asc", label: "Menor preço" },
  { value: "price_desc", label: "Maior preço" },
];

function CatalogSkeleton({
  variant = "desktop",
}: {
  variant?: "desktop" | "mobile";
}) {
  const count = variant === "desktop" ? 9 : 4;
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Carregando catálogo</span>
      <div
        className={
          variant === "desktop"
            ? "grid grid-cols-3 gap-x-8 gap-y-card-row-gap"
            : "grid grid-cols-2 gap-4"
        }
      >
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className="min-w-0">
            <Skeleton
              className={
                variant === "desktop"
                  ? "aspect-nft-card rounded-sm"
                  : "aspect-square rounded-2xl"
              }
            />
            <Skeleton className="mt-3 h-4 w-4/5 rounded-sm" />
            <Skeleton className="mt-2 h-4 w-2/5 rounded-sm" />
          </div>
        ))}
      </div>
    </div>
  );
}

function CatalogPagination({
  page,
  totalPages,
  onChange,
  compact = false,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  compact?: boolean;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav
      className={
        compact
          ? "mt-10 flex items-center justify-center gap-2"
          : "mt-20 flex items-center justify-end gap-2"
      }
      aria-label="Paginação do catálogo"
    >
      {Array.from({ length: totalPages }).map((_, index) => {
        const nextPage = index + 1;
        const active = nextPage === page;
        return (
          <Button
            key={nextPage}
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Página ${nextPage}`}
            aria-current={active ? "page" : undefined}
            onClick={() => onChange(nextPage)}
            className={
              active
                ? "h-pagination w-pagination rounded-none bg-primary text-title-tight font-bold text-primary-foreground hover:bg-accent"
                : "h-pagination w-pagination rounded-none text-title-tight font-normal text-foreground hover:bg-card"
            }
          >
            {nextPage}
          </Button>
        );
      })}
    </nav>
  );
}

export function DesktopCatalog({ search }: { search: CatalogSearch }) {
  const navigate = useNavigate({ from: "/" });
  const { catalog, facets } = useCatalog(search);
  const favorites = useFavorites(
    `/?${new URLSearchParams({ page: String(search.page ?? 1) }).toString()}`,
  );
  // resetScroll: false keeps the user's position when filters/sort change the search params.
  const updateSearch = (patch: Partial<CatalogSearch>) =>
    void navigate({
      search: (previous) => ({ ...previous, ...patch, page: 1 }),
      resetScroll: false,
    });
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
  const changePage = (page: number) =>
    void navigate({ search: (previous) => ({ ...previous, page }) });
  const sortValue = search.sort ?? "default";

  return (
    <section
      id="catalogo"
      className="grid scroll-mt-24 grid-cols-[var(--spacing-catalog-sidebar)_minmax(0,1fr)] gap-12"
      aria-label="Catálogo de NFTs"
    >
      <div className="space-y-6">
        <CatalogFilters
          search={search}
          facets={facets.data}
          onChange={updateSearch}
          onClear={clear}
        />
        <FeaturedBanner />
      </div>

      <div className="min-w-0">
        <div className="flex items-end justify-between gap-6 border-b border-outline-variant pb-2">
          <CatalogTabs
            sort={search.sort}
            onChange={(sort) => updateSearch({ sort })}
          />
          <label className="flex shrink-0 items-center gap-3 font-mono text-label-lg text-foreground">
            <span>Ordenar por:</span>
            <span className="relative inline-flex items-center">
              <select
                aria-label="Ordenar por"
                value={sortValue}
                onChange={(event) => {
                  const value = event.target.value as CatalogSort | "default";
                  updateSearch({
                    sort: value === "default" ? undefined : value,
                  });
                }}
                className="appearance-none bg-transparent pr-6 font-mono text-label-lg text-foreground outline-none"
              >
                {sortOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-card text-foreground"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-0 text-foreground"
                aria-hidden="true"
              />
            </span>
          </label>
        </div>

        <div className="pt-8">
          {catalog.isPending && !catalog.data ? (
            <CatalogSkeleton />
          ) : catalog.isError && !catalog.data ? (
            <ErrorState
              title="Não foi possível carregar o catálogo."
              description="Verifique sua conexão e tente novamente."
              onRetry={() => void catalog.refetch()}
            />
          ) : catalog.data?.items.length ? (
            <div aria-busy={catalog.isFetching}>
              {catalog.isError ? (
                <ErrorState
                  title="Não foi possível atualizar o catálogo."
                  description="Mostrando os últimos resultados carregados."
                  onRetry={() => void catalog.refetch()}
                  className="mb-6"
                />
              ) : null}
              <div className="grid grid-cols-3 gap-x-8 gap-y-card-row-gap">
                {catalog.data.items.map((nft) => (
                  <NftCard
                    key={nft.id}
                    nft={nft}
                    favorite={favorites.isFavorite(nft.id)}
                    favoritePending={favorites.isPending}
                    onToggleFavorite={() => favorites.toggleFavorite(nft)}
                  />
                ))}
              </div>
              <CatalogPagination
                page={catalog.data.page}
                totalPages={catalog.data.totalPages}
                onChange={changePage}
              />
            </div>
          ) : (
            <EmptyState
              title="Nenhum NFT encontrado."
              description="Tente outra busca ou remova os filtros."
            />
          )}
        </div>
      </div>
    </section>
  );
}

function FeaturedBanner() {
  return (
    <aside
      className="relative overflow-hidden bg-[image:var(--gradient-featured)] px-5 pb-1 pt-6"
      aria-label="NFT em destaque"
    >
      <p className="font-mono text-headline-sm font-bold text-accent">
        NFT EM DESTAQUE
      </p>
      <p className="mt-4 text-center font-mono text-headline-md font-bold leading-4 text-foreground">
        OFERTA LIMITADA
      </p>
      <div className="mt-4 overflow-hidden bg-[image:var(--gradient-featured-image)]">
        <img
          src={bannerImage}
          alt="NFT em destaque"
          className="aspect-nft-featured w-full object-cover"
          loading="lazy"
        />
      </div>
      <div className="pointer-events-none absolute right-0 top-0 h-glow w-glow bg-[image:var(--gradient-featured-glow)]" />
    </aside>
  );
}

export function MobileCatalog({ search }: { search: CatalogSearch }) {
  const navigate = useNavigate({ from: "/" });
  const { catalog } = useCatalog(search);
  const favorites = useFavorites(
    `/?${new URLSearchParams({ page: String(search.page ?? 1) }).toString()}`,
  );
  const changePage = (page: number) =>
    void navigate({ search: (previous) => ({ ...previous, page }) });

  if (catalog.isPending && !catalog.data)
    return <CatalogSkeleton variant="mobile" />;
  if (catalog.isError && !catalog.data)
    return (
      <ErrorState
        title="Não foi possível carregar o catálogo."
        description="Verifique sua conexão e tente novamente."
        onRetry={() => void catalog.refetch()}
      />
    );
  if (!catalog.data?.items.length)
    return (
      <EmptyState
        title="Nenhum NFT encontrado."
        description="Tente outra busca ou remova os filtros."
      />
    );

  return (
    <div aria-busy={catalog.isFetching}>
      {catalog.isError ? (
        <ErrorState
          title="Não foi possível atualizar o catálogo."
          description="Mostrando os últimos resultados carregados."
          onRetry={() => void catalog.refetch()}
          className="mb-4"
        />
      ) : null}
      <div className="grid grid-cols-2 gap-x-4 gap-y-6">
        {catalog.data.items.map((nft) => (
          <NftCard
            key={nft.id}
            nft={nft}
            favorite={favorites.isFavorite(nft.id)}
            favoritePending={favorites.isPending}
            onToggleFavorite={() => favorites.toggleFavorite(nft)}
            variant="mobile"
            badgeLabel={nft.availableQty <= 2 ? "RARO" : undefined}
          />
        ))}
      </div>
      <CatalogPagination
        page={catalog.data.page}
        totalPages={catalog.data.totalPages}
        onChange={changePage}
        compact
      />
    </div>
  );
}

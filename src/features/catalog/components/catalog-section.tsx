import { useNavigate } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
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

function CatalogFeedback({
  kind,
  onRetry,
  variant = "desktop",
}: {
  kind: "loading" | "empty" | "error";
  onRetry?: () => void;
  variant?: "desktop" | "mobile";
}) {
  if (kind === "loading") {
    return (
      <div
        className={
          variant === "desktop"
            ? "grid grid-cols-3 gap-x-8 gap-y-[72px]"
            : "grid grid-cols-2 gap-4"
        }
        aria-busy="true"
        aria-label="Carregando catálogo"
      >
        {Array.from({ length: variant === "desktop" ? 9 : 4 }).map(
          (_, index) => (
            <div
              key={index}
              className={
                variant === "desktop"
                  ? "skeleton-shimmer aspect-[0.86] rounded-sm bg-[#241612]"
                  : "skeleton-shimmer aspect-[0.72] rounded-[20px] bg-[#241612]"
              }
            />
          ),
        )}
      </div>
    );
  }
  if (kind === "error")
    return (
      <div
        className="border border-[#55321f] bg-[#241612] p-8 text-center"
        role="alert"
      >
        <Text variant="title-md">Não foi possível carregar o catálogo.</Text>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={onRetry}
        >
          Tentar novamente
        </Button>
      </div>
    );
  return (
    <div className="border border-[#55321f] bg-[#241612] p-8 text-center">
      <Text variant="title-md">Nenhum NFT encontrado.</Text>
      <Text variant="body-md" tone="secondary" className="mt-2 block">
        Tente outra busca ou remova os filtros.
      </Text>
    </div>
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
      className="grid scroll-mt-24 grid-cols-[310px_minmax(0,1fr)] gap-12"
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
        <div className="flex items-end justify-between gap-6 border-b border-[#55321f] pb-2">
          <CatalogTabs
            sort={search.sort}
            onChange={(sort) => updateSearch({ sort })}
          />
          <label className="flex shrink-0 items-center gap-3 font-mono text-[15px] text-[#f5f1eb]">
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
                className="appearance-none bg-transparent pr-6 font-mono text-[15px] text-[#f5f1eb] outline-none"
              >
                {sortOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-[#241612] text-[#f5f1eb]"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-0 text-[#f5f1eb]"
                aria-hidden="true"
              />
            </span>
          </label>
        </div>

        <div className="pt-8">
          {catalog.isPending ? (
            <CatalogFeedback kind="loading" />
          ) : catalog.isError ? (
            <CatalogFeedback
              kind="error"
              onRetry={() => void catalog.refetch()}
            />
          ) : catalog.data?.items.length ? (
            <>
              <div className="grid grid-cols-3 gap-x-8 gap-y-[72px]">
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
              {catalog.data.totalPages > 1 ? (
                <nav
                  className="mt-20 flex items-center justify-end gap-2"
                  aria-label="Paginação do catálogo"
                >
                  {Array.from({ length: catalog.data.totalPages }).map(
                    (_, index) => {
                      const page = index + 1;
                      const active = page === catalog.data?.page;
                      return (
                        <Button
                          key={page}
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Página ${page}`}
                          onClick={() => changePage(page)}
                          className={
                            active
                              ? "h-[35px] w-[35px] rounded-none bg-[#d28a4c] text-[18px] font-bold text-[#140d0a] hover:bg-[#dd9a5f]"
                              : "h-[35px] w-[35px] rounded-none text-[18px] font-normal text-[#f5f1eb] hover:bg-[#241612]"
                          }
                        >
                          {page}
                        </Button>
                      );
                    },
                  )}
                </nav>
              ) : null}
            </>
          ) : (
            <CatalogFeedback kind="empty" />
          )}
        </div>
      </div>
    </section>
  );
}

function FeaturedBanner() {
  return (
    <aside
      className="relative overflow-hidden bg-[linear-gradient(180deg,rgba(210,138,76,0.1)_0%,rgba(210,138,76,0.03)_100%)] px-5 pb-1 pt-6"
      aria-label="NFT em destaque"
    >
      <p className="font-mono text-[24px] font-bold leading-8 text-[#e89b55]">
        NFT EM DESTAQUE
      </p>
      <p className="mt-4 text-center font-mono text-[22px] font-bold leading-4 text-[#f5f1eb]">
        OFERTA LIMITADA
      </p>
      <div className="mt-4 overflow-hidden bg-[linear-gradient(180deg,#2f1d15_0%,#241612_100%)]">
        <img
          src={bannerImage}
          alt="NFT em destaque"
          className="aspect-[0.84] w-full object-cover"
          loading="lazy"
        />
      </div>
      <div className="pointer-events-none absolute right-0 top-0 h-[45px] w-[45px] bg-[linear-gradient(145.46deg,rgba(210,138,76,0.3)_0%,rgba(210,138,76,0)_100%)]" />
    </aside>
  );
}

export function MobileCatalog({ search }: { search: CatalogSearch }) {
  const { catalog } = useCatalog(search);
  const favorites = useFavorites(
    `/?${new URLSearchParams({ page: String(search.page ?? 1) }).toString()}`,
  );

  if (catalog.isPending)
    return <CatalogFeedback kind="loading" variant="mobile" />;
  if (catalog.isError)
    return (
      <CatalogFeedback
        kind="error"
        variant="mobile"
        onRetry={() => void catalog.refetch()}
      />
    );
  if (!catalog.data?.items.length)
    return <CatalogFeedback kind="empty" variant="mobile" />;

  return (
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
  );
}

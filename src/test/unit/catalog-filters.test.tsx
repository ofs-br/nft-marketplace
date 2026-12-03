import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { CatalogFilters } from '@/features/catalog/components/catalog-filters'
import type {
  CatalogFacetsResponse,
  CatalogSearch,
} from "@/shared/contracts/catalog";

beforeAll(() => {
  if (!globalThis.ResizeObserver) {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

afterEach(cleanup);

const facets: CatalogFacetsResponse = {
  categories: ["Fotografia"],
  collections: ["Kurio Editions"],
  networks: ["Ethereum"],
  statuses: ["available"],
  categoryCounts: [{ value: "Fotografia", count: 12 }],
  collectionCounts: [],
  networkCounts: [{ value: "Ethereum", count: 119 }],
  statusCounts: [],
  priceRange: { min: "0.02", max: "12.30" },
  total: 1,
};

function renderFilters(search: CatalogSearch = { page: 1 }) {
  const onChange = vi.fn();
  const onClear = vi.fn();
  render(
    <CatalogFilters
      search={search}
      facets={facets}
      onChange={onChange}
      onClear={onClear}
    />,
  );
  return { onChange, onClear };
}

describe("CatalogFilters", () => {
  it("renders visually hidden checkboxes and no sort block", () => {
    renderFilters();

    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes).toHaveLength(2);
    for (const checkbox of checkboxes) {
      expect(checkbox.className).toContain("sr-only");
    }

    expect(screen.queryByText("Ordenar por")).toBeNull();
    expect(screen.getByRole("button", { name: "Limpar filtros" })).toBeTruthy();
  });

  it("renders a dual price slider with min and max handles", () => {
    renderFilters();

    expect(
      screen.getByRole("slider", { name: "Preço mínimo em ETH" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("slider", { name: "Preço máximo em ETH" }),
    ).toBeTruthy();
    expect(screen.getByText("Preço: 0,02 - 12,30 ETH")).toBeTruthy();
  });

  it("applies both min and max to the search", () => {
    const { onChange } = renderFilters();

    const minThumb = screen.getByRole("slider", {
      name: "Preço mínimo em ETH",
    });
    minThumb.focus();
    fireEvent.keyDown(minThumb, { key: "ArrowRight" });
    const maxThumb = screen.getByRole("slider", {
      name: "Preço máximo em ETH",
    });
    maxThumb.focus();
    fireEvent.keyDown(maxThumb, { key: "ArrowLeft" });
    fireEvent.click(screen.getByRole("button", { name: "Aplicar" }));

    expect(onChange).toHaveBeenCalledWith({
      priceMin: "0.03",
      priceMax: "12.29",
    });
  });

  it("clears price bounds when applying the full range", () => {
    const { onChange } = renderFilters();

    fireEvent.click(screen.getByRole("button", { name: "Aplicar" }));

    expect(onChange).toHaveBeenCalledWith({
      priceMin: undefined,
      priceMax: undefined,
    });
  });

  it("initializes the handles from priceMin and priceMax", () => {
    renderFilters({ page: 1, priceMin: "1.00", priceMax: "5.50" });

    expect(screen.getByText("Preço: 1,00 - 5,50 ETH")).toBeTruthy();
  });

  it("toggles category filters through the accessible checkbox", () => {
    const { onChange } = renderFilters();

    fireEvent.click(screen.getByRole("checkbox", { name: /Fotografia/ }));

    expect(onChange).toHaveBeenCalledWith({ categories: ["Fotografia"] });
  });
});

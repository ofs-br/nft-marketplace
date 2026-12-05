import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import type { CatalogFacetsResponse, CatalogSearch } from '@/shared/contracts/catalog'
import { centsToEth, ethToCents } from '@/shared/lib/money'

const FALLBACK_MIN = '0.02'
const FALLBACK_MAX = '12.30'

function checkboxPatch(current: string[] | undefined, value: string) {
  const next = current?.includes(value) ? current.filter((item) => item !== value) : [...(current ?? []), value]
  return next.length ? next : undefined
}

function formatCents(cents: number) {
  const [whole, decimals = ''] = centsToEth(cents).split('.')
  return `${whole},${decimals}`
}

function clampRange(values: number[], min: number, max: number): [number, number] {
  const [rawMin = min, rawMax = max] = values
  const lo = Math.min(rawMin, rawMax)
  const hi = Math.max(rawMin, rawMax)
  return [Math.min(max, Math.max(min, lo)), Math.min(max, Math.max(min, hi))]
}

type CatalogFiltersProps = {
  search: CatalogSearch
  facets?: CatalogFacetsResponse
  onChange: (patch: Partial<CatalogSearch>) => void
  onClear: () => void
  variant?: 'desktop' | 'mobile'
}

export function CatalogFilters({ search, facets, onChange, onClear, variant = 'desktop' }: CatalogFiltersProps) {
  const min = facets?.priceRange.min ?? FALLBACK_MIN
  const max = facets?.priceRange.max ?? FALLBACK_MAX
  const minCents = ethToCents(min)
  const maxCents = ethToCents(max)
  const selectedRange = clampRange(
    [ethToCents(search.priceMin ?? min), ethToCents(search.priceMax ?? max)],
    minCents,
    maxCents,
  )
  const [draftRange, setDraftRange] = useState<[number, number] | null>(null)
  const range = draftRange ?? selectedRange

  const applyRange = () => {
    onChange({
      priceMin: range[0] === minCents ? undefined : centsToEth(range[0]),
      priceMax: range[1] === maxCents ? undefined : centsToEth(range[1]),
    })
    setDraftRange(null)
  }

  const shellClass = variant === 'desktop'
    ? 'space-y-10 bg-card p-5'
    : 'space-y-8'

  return (
    <aside className={shellClass} aria-label="Filtros do catálogo">
      <FilterGroup
        title="Coleções"
        values={facets?.categoryCounts?.map((item) => ({ value: item.value, label: item.value, count: item.count })) ?? (facets?.categories ?? []).map((value) => ({ value, label: value }))}
        selected={search.categories ?? []}
        onToggle={(value) => onChange({ categories: checkboxPatch(search.categories, value) })}
      />

      <section className="space-y-3" aria-label="Faixa de preço">
        <h3 className="font-mono text-title-tight font-bold text-foreground">Faixa de preço</h3>
        <div className="space-y-3 pl-3">
          <Slider
            min={minCents}
            max={maxCents}
            step={1}
            value={range}
            minStepsBetweenThumbs={0}
            thumbLabels={['Preço mínimo em ETH', 'Preço máximo em ETH']}
            onValueChange={(values) => setDraftRange(clampRange(values, minCents, maxCents))}
          />
          <p className="font-mono text-label-lg font-normal text-foreground">
            Preço: {formatCents(range[0])} - {formatCents(range[1])} ETH
          </p>
          <Button
            type="button"
            size="sm"
            className="h-control-sm rounded-md px-3 text-body-lg font-bold leading-5 text-primary-foreground"
            onClick={applyRange}
          >
            Aplicar
          </Button>
        </div>
      </section>

      <FilterGroup
        title="Rede"
        values={facets?.networkCounts?.map((item) => ({ value: item.value, label: item.value, count: item.count })) ?? (facets?.networks ?? []).map((value) => ({ value, label: value }))}
        selected={search.networks ?? []}
        onToggle={(value) => onChange({ networks: checkboxPatch(search.networks, value) as CatalogSearch['networks'] })}
      />

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="px-0 text-text-secondary hover:text-foreground"
        onClick={() => { onClear(); setDraftRange(null) }}
      >
        Limpar filtros
      </Button>
    </aside>
  )
}

type FilterValue = { value: string; label: string; count?: number }

function FilterGroup({ title, values, selected, onToggle }: { title: string; values: FilterValue[]; selected: string[]; onToggle: (value: string) => void }) {
  return (
    <fieldset className="space-y-3">
      <legend className="font-mono text-title-tight font-bold text-foreground">{title}</legend>
      <div className="space-y-0 pl-3">
        {values.map((item) => {
          const isSelected = selected.includes(item.value)
          return (
            <label
              key={item.value}
              className="flex min-h-control cursor-pointer items-center justify-between gap-4 rounded-sm font-mono text-label-lg leading-10 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent"
            >
              <span className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => onToggle(item.value)}
                  className="sr-only"
                />
                <span className={isSelected ? 'text-accent' : 'text-text-secondary'}>{item.label}</span>
              </span>
              {typeof item.count === 'number' ? (
                <span className={isSelected ? 'text-label-lg font-bold text-accent' : 'text-label-lg font-normal text-text-secondary'}>
                  ({item.count})
                </span>
              ) : null}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

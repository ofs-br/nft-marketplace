import type { CatalogSort } from '@/shared/contracts/catalog'
import { cn } from '@/shared/lib/utils'

const tabs: Array<{ value: CatalogSort | undefined; label: string }> = [
  { value: undefined, label: 'Todos os NFTs' },
  { value: 'recent', label: 'Novos lançamentos' },
  { value: 'popular', label: 'Em alta' },
]

export function CatalogTabs({ sort, onChange, variant = 'desktop' }: { sort?: CatalogSort; onChange: (sort?: CatalogSort) => void; variant?: 'desktop' | 'mobile' }) {
  return (
    <div
      className={cn('flex overflow-x-auto', variant === 'desktop' ? 'gap-5 border-b border-outline-variant pb-2' : 'gap-4 pb-1')}
      role="tablist"
      aria-label="Filtrar catálogo"
    >
      {tabs.map((tab) => {
        const selected = sort === tab.value || (!sort && !tab.value)
        return (
          <button
            key={tab.label}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.value)}
            className={cn(
              'shrink-0 whitespace-nowrap font-mono transition-colors',
              variant === 'desktop' ? 'pb-1 text-label-lg font-medium leading-4' : 'pb-1 text-body-sm leading-4',
              selected
                ? 'border-b-2 border-primary text-accent'
                : 'border-b-2 border-transparent text-foreground hover:text-accent',
              variant === 'mobile' && selected && 'font-bold',
            )}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

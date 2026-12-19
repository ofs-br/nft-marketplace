import { useRef, type KeyboardEvent } from 'react'
import type { CatalogSort } from '@/shared/contracts/catalog'
import { cn } from '@/shared/lib/utils'

const tabs: Array<{ value: CatalogSort | undefined; label: string }> = [
  { value: undefined, label: 'Todos os NFTs' },
  { value: 'recent', label: 'Novos lançamentos' },
  { value: 'popular', label: 'Em alta' },
]

export function CatalogTabs({ sort, onChange, variant = 'desktop' }: { sort?: CatalogSort; onChange: (sort?: CatalogSort) => void; variant?: 'desktop' | 'mobile' }) {
  const buttons = useRef<Array<HTMLButtonElement | null>>([])
  const selectedIndex = tabs.findIndex((tab) => (sort ?? undefined) === tab.value)
  const tabStopIndex = selectedIndex === -1 ? 0 : selectedIndex

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index
    switch (event.key) {
      case 'ArrowRight':
        next = (index + 1) % tabs.length
        break
      case 'ArrowLeft':
        next = (index - 1 + tabs.length) % tabs.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = tabs.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    const target = tabs[next]
    if (!target) return
    onChange(target.value)
    buttons.current[next]?.focus()
  }

  return (
    <div
      className={cn('flex overflow-x-auto', variant === 'desktop' ? 'gap-5 border-b border-outline-variant pb-2' : 'gap-4 pb-1')}
      role="tablist"
      aria-label="Filtrar catálogo"
    >
      {tabs.map((tab, index) => {
        const selected = selectedIndex === index
        return (
          <button
            key={tab.label}
            ref={(element) => { buttons.current[index] = element }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={index === tabStopIndex ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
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

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Button } from '../../components/ui/button'
import { buttonVariants } from '../../components/ui/button-variants'

describe('buttonVariants', () => {
  it('matches the Kurio primary CTA pattern', () => {
    const classes = buttonVariants({ variant: 'primary' })

    expect(classes).toContain('bg-primary')
    expect(classes).toContain('text-primary-foreground')
    expect(classes).toContain('px-6')
    expect(classes).toContain('py-3')
    expect(classes).toContain('rounded-sm')
  })

  it('matches the Kurio icon button pattern', () => {
    const classes = buttonVariants({ variant: 'icon' })

    expect(classes).toContain('h-control')
    expect(classes).toContain('w-control')
    expect(classes).toContain('bg-surface-card')
    expect(classes).toContain('border-outline')
  })

  it('matches the Kurio button-with-icon pattern', () => {
    const classes = buttonVariants({ variant: 'with-icon' })

    expect(classes).toContain('gap-2')
    expect(classes).toContain('px-4')
    expect(classes).toContain('py-2.5')
    expect(classes).toContain('bg-primary')
  })

  it('keeps asChild composition without adding a wrapper', () => {
    const markup = renderToStaticMarkup(
      <Button asChild variant="primary">
        <a href="/market">Explore</a>
      </Button>,
    )

    expect(markup).toMatch(/^<a href="\/market" /)
    expect(markup).toContain('bg-primary')
  })
})

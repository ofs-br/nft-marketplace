import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Text } from '@/components/ui/text'
import { textVariants } from '@/components/ui/text-variants'

describe('textVariants', () => {
  it('maps display typography to the Kurio scale', () => {
    const classes = textVariants({ variant: 'display-lg' })

    expect(classes).toContain('font-mono')
    expect(classes).toContain('text-[43px]')
    expect(classes).toContain('leading-[54px]')
    expect(classes).toContain('max-[640px]:text-[28px]')
  })

  it('uses semantic tone tokens', () => {
    expect(textVariants({ variant: 'body-md', tone: 'secondary' })).toContain('text-text-secondary')
    expect(textVariants({ variant: 'body-md', tone: 'success' })).toContain('text-success')
  })

  it('allows callers to compose additional classes', () => {
    expect(textVariants({ variant: 'caption', className: 'tracking-wide' })).toContain('tracking-wide')
  })

  it('renders a semantic default element for a typography variant', () => {
    const markup = renderToStaticMarkup(<Text variant="headline-lg">Kurio</Text>)

    expect(markup).toMatch(/^<h2 /)
    expect(markup).toContain('font-mono')
  })

  it('supports asChild composition without adding a wrapper', () => {
    const markup = renderToStaticMarkup(
      <Text asChild variant="title-md">
        <a href="/market">Explore</a>
      </Text>,
    )

    expect(markup).toMatch(/^<a href="\/market" /)
    expect(markup).toContain('font-mono')
  })
})

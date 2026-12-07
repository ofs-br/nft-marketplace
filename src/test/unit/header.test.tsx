import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Header, type HeaderNavItem } from '@/app/components/header'

const navItems: HeaderNavItem[] = [
  { id: 'home', label: 'Início', href: '/?page=1' },
  { id: 'market', label: 'Mercado', href: '/?page=1#catalogo' },
  { id: 'cart', label: 'Carrinho', href: '/cart' },
  { id: 'profile', label: 'Perfil', href: '/profile' },
]

describe('Header', () => {
  it('renders Kurio navigation and accessible actions', () => {
    const markup = renderToStaticMarkup(
      <Header navItems={navItems} activeItem="home" cartCount={4} />,
    )

    expect(markup).toContain('KURIO')
    expect(markup).toContain('Navegação principal')
    expect(markup).toContain('Início')
    expect(markup).toContain('Mercado')
    expect(markup).toContain('Carrinho')
    expect(markup).toContain('Perfil')
    expect(markup).toContain('Buscar no mercado')
    expect(markup).toContain('Abrir carrinho de NFTs (4 itens)')
    expect(markup).toContain('Entrar')
    // every nav item points at a real destination
    expect(markup).toContain('href="/cart"')
    expect(markup).toContain('href="/profile"')
    expect(markup).not.toContain('#colecoes')
    expect(markup).not.toContain('#diario')
  })

  it('marks the current page and keeps the active style', () => {
    const markup = renderToStaticMarkup(
      <Header navItems={navItems} activeItem="home" cartCount={0} />,
    )

    expect(markup).toContain('aria-current="page"')
    expect(markup).toContain('border-primary')
  })

  it('uses the authenticated action label and icon', () => {
    const markup = renderToStaticMarkup(
      <Header navItems={navItems} isAuthenticated cartCount={0} />,
    )

    expect(markup).toContain('Sair')
    expect(markup).toContain('lucide-log-out')
    expect(markup).not.toContain('Abrir carrinho de NFTs (0 itens)')
  })

  it('exposes a search entry point for the catalog', () => {
    const markup = renderToStaticMarkup(
      <Header navItems={navItems} onSearch={() => undefined} />,
    )

    expect(markup).toContain('Buscar no mercado')
    expect(markup).toContain('aria-label="Buscar no mercado"')
  })
})

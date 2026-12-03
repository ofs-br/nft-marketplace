import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Header, type HeaderNavItem } from '@/app/components/header'

const navItems: HeaderNavItem[] = [
  { id: 'home', label: 'Início', href: '/' },
  { id: 'market', label: 'Mercado', href: '/?page=1#catalogo' },
  { id: 'collections', label: 'Coleções', href: '/?page=1#colecoes' },
  { id: 'journal', label: 'Diário', href: '/?page=1#diario' },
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
    expect(markup).toContain('Coleções')
    expect(markup).toContain('Diário')
    expect(markup).toContain('Buscar no mercado')
    expect(markup).toContain('Cart')
    expect(markup).toContain('Abrir carrinho de NFTs (4 itens)')
    expect(markup).toContain('Entrar')
  })

  it('uses the authenticated action label and icon', () => {
    const markup = renderToStaticMarkup(
      <Header navItems={navItems} isAuthenticated cartCount={0} />,
    )

    expect(markup).toContain('Sair')
    expect(markup).toContain('lucide-log-out')
    expect(markup).not.toContain('Abrir carrinho de NFTs (0 itens)')
  })
})

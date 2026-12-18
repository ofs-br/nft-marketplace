import { expect, test } from '@playwright/test'

test('skip link is the first focusable element and jumps to main content', async ({ page }) => {
  await page.goto('/')
  const skip = page.getByRole('link', { name: 'Pular para o conteúdo' })
  // O app é montado depois do MSW (docs/architecture.md); esperar o shell antes de tabular.
  await expect(skip).toBeAttached()
  await page.keyboard.press('Tab')
  await expect(skip).toBeFocused()
  await expect(skip).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()
})

test('document language and visible error copy are pt-BR', async ({ page }) => {
  await page.goto('/rota-inexistente')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.getByRole('heading', { name: /página não encontrada/i })).toBeVisible()
  await expect(page.getByText(/não encontrada|não existe/i).first()).toBeVisible()
})

test('catalog tabs respond to arrow keys with a single tab stop', async ({ page }) => {
  await page.goto('/?page=1')
  const tabs = page.getByRole('tab').filter({ visible: true }) // desktop e mobile coexistem no DOM
  await expect(tabs).toHaveCount(3) // Todos, Novos, Em alta
  await tabs.first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(tabs.nth(1)).toBeFocused()
})

test('each route exposes exactly one h1 and cart has a visible one', async ({ page }) => {
  for (const route of ['/', '/nfts/nft_01', '/cart']) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
})

test('reduced motion uses instant scrolling when navigating to the catalog', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?page=1')
  await page.evaluate(() => {
    const original = Element.prototype.scrollIntoView
    const behaviors: string[] = []
    Element.prototype.scrollIntoView = function (options?: ScrollIntoViewOptions | boolean) {
      const behavior = typeof options === 'object' ? (options.behavior ?? 'auto') : 'auto'
      behaviors.push(behavior)
      document.documentElement.setAttribute('data-scroll-behaviors', behaviors.join(','))
      return original.call(this, options)
    }
  })
  const marketLink = page.getByRole('link', { name: 'Mercado' })
  await expect(marketLink).toBeVisible()
  await marketLink.click()
  await expect(page.locator('html')).toHaveAttribute('data-scroll-behaviors', 'auto')
})

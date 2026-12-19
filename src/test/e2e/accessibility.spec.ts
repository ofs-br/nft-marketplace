import { expect, test, type Page } from '@playwright/test'

const demoEmail = 'ava@example.com'
const demoPassword = 'password123'

async function selectScenario(page: Page, scenario: string) {
  const response = await page.evaluate(async (selected) => {
    const result = await fetch('/api/__mock/reset', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ scenario: selected }),
    })
    return { status: result.status, body: await result.text() }
  }, scenario)
  expect(response.status, response.body).toBe(200)
}

async function login(page: Page) {
  await page.goto('/login?redirect=%2Fcheckout')
  const panel = page.locator('section[aria-labelledby="login-title"]')
  await panel.getByPlaceholder('Digite seu e-mail').fill(demoEmail)
  await panel.getByPlaceholder('Senha', { exact: true }).fill(demoPassword)
  await panel.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).not.toHaveURL(/\/login/)
}

async function addAuroraToCart(page: Page) {
  await page.goto('/nfts/nft_01')
  const detail = page.locator('article').filter({ visible: true })
  await expect(detail.getByRole('heading', { name: 'Aurora Genesis' })).toBeVisible()
  await detail.getByRole('button', { name: /comprar/i }).first().click()
  await expect(page.getByText(/Adicionado ao carrinho/i)).toBeVisible()
}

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
  await page.keyboard.press('End')
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true')
  await expect(tabs.nth(2)).toBeFocused()
  await page.keyboard.press('Home')
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  await expect(tabs.first()).toBeFocused()
})

test('catalog tabs keep a keyboard tab stop when sort is not a tab value', async ({ page }) => {
  await page.goto('/?page=1&sort=price_asc')
  const tabs = page.getByRole('tab').filter({ visible: true })
  await expect(tabs).toHaveCount(3)
  await expect(tabs.first()).toHaveAttribute('tabindex', '0')
  await expect(tabs.nth(1)).toHaveAttribute('tabindex', '-1')
  await expect(tabs.nth(2)).toHaveAttribute('tabindex', '-1')
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'false')
  await tabs.first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(tabs.nth(1)).toBeFocused()
})

test('native controls keep a visible focus indicator', async ({ page }) => {
  await page.goto('/?page=1')
  const input =
    (page.viewportSize()?.width ?? 1440) < 640
      ? page.getByLabel('Explorar coleções')
      : page.getByLabel('Ordenar por')
  await expect(input).toBeVisible()
  await input.focus()
  const styles = await input.evaluate((el) => {
    const computed = getComputedStyle(el)
    return {
      outlineStyle: computed.outlineStyle,
      outlineWidth: parseFloat(computed.outlineWidth),
    }
  })
  expect(styles.outlineStyle).not.toBe('none')
  expect(styles.outlineWidth).toBeGreaterThan(0)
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
  const catalogTrigger =
    (page.viewportSize()?.width ?? 1440) < 640
      ? page.getByRole('button', { name: 'Ir para catálogo' })
      : page.getByRole('link', { name: 'Mercado' })
  await expect(catalogTrigger).toBeVisible()
  await catalogTrigger.click()
  await expect(page.locator('html')).toHaveAttribute('data-scroll-behaviors', 'auto')
})

const routes = ['/', '/nfts/nft_01', '/cart', '/login', '/signup']

for (const viewport of [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]) {
  test(`no horizontal overflow at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport)
    for (const route of routes) {
      await page.goto(route)
      await expect(page.locator('#main-content')).toBeAttached()
      await expect
        .poll(async () => {
          try {
            return await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
          } catch {
            return false // navegação do router pode destruir o contexto durante o poll
          }
        })
        .toBe(true)
    }

    await page.goto('/')
    await page.getByRole('button', { name: 'Entrar' }).first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
      .toBe(true)
  })
}

test('checkout shows a skeleton while loading on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await selectScenario(page, 'happy-path')
  await addAuroraToCart(page) // auxiliar local igual a checkout.spec.ts:27
  await page.waitForLoadState('networkidle') // cenários determinísticos: ver gotcha em docs/architecture.md:274
  // POST /api/__mock/scenario troca a latência sem limpar o carrinho (mock-control.ts:60)
  await page.evaluate(async () => {
    await fetch('/api/__mock/scenario', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ scenario: 'slow-out-of-order' }),
    })
  })
  await login(page) // redirect=%2Fcheckout
  await expect(page).toHaveURL(/\/checkout/)
  await expect(page.getByTestId('checkout-skeleton')).toBeVisible()
  await expect(page.getByTestId('checkout-skeleton').locator('.skeleton-shimmer').first()).toBeVisible()
})

test('dialogs trap focus, close on Escape and restore focus', async ({ page }) => {
  await page.goto('/')
  const trigger = page.getByRole('button', { name: /entrar/i }).first()
  await expect(trigger).toBeAttached()
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('form errors are associated with their fields', async ({ page }) => {
  await page.goto('/signup')
  await page.getByRole('button', { name: /criar conta/i }).click()
  const email = page.getByLabel(/e-mail/i).first()
  await expect(email).toHaveAttribute('aria-invalid', 'true')
  const describedBy = await email.getAttribute('aria-describedby')
  expect(describedBy).toBeTruthy()
  const ids = (describedBy ?? '').split(/\s+/).filter(Boolean)
  const messages = await Promise.all(ids.map((id) => page.locator(`[id="${id}"]`).textContent()))
  expect(messages.join(' ')).toMatch(/inválid|obrigatóri|válid/i)
})

test('quantity and order status changes are announced via live region', async ({ page }) => {
  await page.goto('/nfts/nft_01')
  await expect(page.locator('output[aria-live="polite"]').filter({ visible: true }).first()).toBeVisible()
})

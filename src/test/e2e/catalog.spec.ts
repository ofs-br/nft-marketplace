import { expect, test } from '@playwright/test'

test.describe('catalog', () => {
  test('desktop shows hero carousel, tabs, filters, sort and pagination', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    await expect(page.getByRole('heading', { name: /SEJA DONO DO FUTURO/i })).toBeVisible()
    const hero = page.getByRole('region', { name: 'NFTs em destaque' })
    await expect(hero).toBeVisible()
    await expect(hero.locator('img')).toHaveCount(3)
    await page.getByRole('button', { name: 'Ir para destaque 2' }).click()
    await expect(page.getByRole('button', { name: 'Ir para destaque 2' })).toHaveAttribute('aria-current', 'true')
    await page.getByRole('button', { name: 'EXPLORAR' }).click()
    await expect(page.locator('#catalogo')).toBeInViewport()
    await expect(page.getByRole('tab', { name: 'Todos os NFTs' })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Novos lançamentos' })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Em alta' })).toBeVisible()

    await expect(page.getByRole('region', { name: 'Catálogo de NFTs' }).getByText('Coleções')).toBeVisible()
    await expect(page.getByRole('slider', { name: 'Preço mínimo em ETH' })).toBeVisible()
    await expect(page.getByRole('slider', { name: 'Preço máximo em ETH' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Catálogo de NFTs' }).getByText('Rede', { exact: true })).toBeVisible()

    await page.getByLabel('Ordenar por').selectOption('price_asc')
    await expect(page).toHaveURL(/sort=price_asc/)

    await page.getByRole('button', { name: 'Página 2' }).click()
    await expect(page).toHaveURL(/page=2/)
    await expect(page.getByRole('button', { name: 'Página 2' })).toBeVisible()

    await page.locator('label').filter({ hasText: 'Fotografia' }).first().click()
    await expect(page).toHaveURL(/categories=/)
    await expect(page.getByRole('heading', { name: 'Neon District Runner' }).first()).toBeVisible()
  })

  test('keeps the scroll position when a filter is applied', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    const filter = page.locator('label').filter({ hasText: 'Fotografia' }).first()
    const filterTop = await filter.evaluate((element) => element.getBoundingClientRect().top + window.scrollY)
    await page.evaluate((top) => window.scrollTo(0, Math.max(0, top - 300)), filterTop)
    const before = await page.evaluate(() => window.scrollY)
    expect(before).toBeGreaterThan(0)

    await filter.click()
    await expect(page).toHaveURL(/categories=/)

    const after = await page.evaluate(() => window.scrollY)
    expect(after).toBeGreaterThan(0)
    expect(Math.abs(after - before)).toBeLessThan(40)
  })

  test('mobile shows pencil tabs and filter sheet', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    await expect(page.getByRole('heading', { name: /SEJA DONO DA CULTURA DIGITAL/i })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Todos os NFTs' })).toBeVisible()
    await expect(page.getByPlaceholder('Explorar coleções')).toBeVisible()

    await page.getByRole('button', { name: 'Abrir filtros' }).click()
    const dialog = page.getByRole('dialog', { name: 'Filtros do catálogo' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'Filtros' })).toBeVisible()
    await dialog.locator('label').filter({ hasText: 'Ethereum' }).first().click()
    await dialog.getByRole('button', { name: 'Ver resultados' }).click()
    await expect(page).toHaveURL(/networks=/)
  })
})

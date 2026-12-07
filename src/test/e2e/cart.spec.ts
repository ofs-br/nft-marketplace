import { expect, test } from '@playwright/test'

test.describe('Cart', () => {
  test('adds item from detail, updates quantity, applies invalid coupon, removes item', async ({ page }) => {
    await page.goto('/nfts/nft_01')

    const detail = page.locator('article').filter({ visible: true })
    await expect(detail.getByRole('heading', { name: 'Aurora Genesis' })).toBeVisible()
    await detail.getByRole('button', { name: /comprar/i }).first().click()
    await expect(page.getByText(/Adicionado ao carrinho/i)).toBeVisible()

    await page.goto('/cart')
    await expect(page.getByRole('heading', { name: 'Resumo da carteira' })).toBeVisible()
    await expect(page.getByText('Aurora Genesis')).toBeVisible()

    const increase = page.getByRole('button', { name: /Aumentar quantidade de Aurora Genesis/i }).first()
    await increase.click()
    await expect(page.locator('p:visible', { hasText: '2.38 ETH' }).first()).toBeVisible()

    await page.getByLabel('Código promocional').fill('INVALIDO')
    await page.getByRole('button', { name: 'Aplicar' }).click()
    await expect(page.locator('[role="alert"]:visible', { hasText: /inválid|invalid/i }).first()).toBeVisible()

    await page.getByRole('button', { name: /Remover Aurora Genesis do carrinho/i }).first().click()
    await expect(page.getByText(/Seu carrinho está vazio/i)).toBeVisible()
  })
})

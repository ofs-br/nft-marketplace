import { expect, test } from '@playwright/test'

test('home renders the Pencil marketplace shell', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /SEJA DONO/ })).toBeVisible()
  const cartLink = page.getByRole('link', { name: /Cart|Carrinho/i }).first()
  await expect(cartLink).toBeVisible()
})

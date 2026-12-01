import { expect, test } from '@playwright/test'

test('home renders boilerplate shell', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Discover NFTs' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Cart' })).toBeVisible()
})

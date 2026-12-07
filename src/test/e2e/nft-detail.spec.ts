import { expect, test } from '@playwright/test'

test.describe('NFT detail', () => {
  test('renders a deep-linked NFT with gallery, editions and purchase action', async ({
    page,
  }) => {
    await page.goto('/nfts/nft_01')

    await expect(
      page.getByRole('heading', { name: 'Aurora Genesis' }),
    ).toBeVisible()
    await expect(
      page.getByRole('img', { name: /Aurora Genesis/ }).first(),
    ).toBeVisible()

    // Desktop and mobile layouts stay mounted for CSS breakpoints, so scope
    // the price/actions to the article that is actually visible at this size.
    const detail = page.locator('article').filter({ visible: true })
    await expect(detail.getByText('1.19 ETH').first()).toBeVisible()

    const editions = detail.getByRole('radio')
    await expect(editions.first()).toBeVisible()
    await editions.first().check()

    await expect(
      detail.getByRole('button', { name: /comprar/i }).first(),
    ).toBeVisible()
  })

  test('shows a recoverable not-found state for an unknown NFT', async ({
    page,
  }) => {
    await page.goto('/nfts/nft_missing')

    await expect(
      page.getByRole('heading', { name: /NFT não encontrado/i }),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: /Voltar ao mercado/i }),
    ).toBeVisible()
  })
})

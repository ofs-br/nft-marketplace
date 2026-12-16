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

async function prepareCheckout(page: Page, scenario = 'happy-path') {
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await selectScenario(page, scenario)
  await login(page)
  await addAuroraToCart(page)
  await page.goto('/checkout')
  await expect(page.getByRole('button', { name: 'Confirmar compra' }).filter({ visible: true })).toBeVisible()
}

test.describe('Checkout', () => {
  test('confirms a purchase and removes the items from the cart', async ({ page }) => {
    await prepareCheckout(page)

    await page.getByRole('button', { name: 'Confirmar compra' }).filter({ visible: true }).click()

    await expect(page).toHaveURL(/\/orders\/ord_/)
    await expect(
      page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' }).filter({ visible: true }),
    ).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('link', { name: 'Ver no Etherscan' }).filter({ visible: true })).toBeVisible()

    await page.goto('/cart')
    await expect(page.getByText(/Seu carrinho está vazio/i).filter({ visible: true })).toBeVisible()
  })

  test('shows the refused order and allows retry', async ({ page }) => {
    await prepareCheckout(page, 'payment-refused')

    await page.getByRole('button', { name: 'Confirmar compra' }).filter({ visible: true }).click()

    await expect(page).toHaveURL(/\/orders\/ord_/)
    await expect(
      page.getByRole('heading', { name: 'Pagamento recusado' }).filter({ visible: true }),
    ).toBeVisible({ timeout: 15_000 })

    await page.getByRole('button', { name: 'Tentar novamente' }).filter({ visible: true }).click()
    await expect(page).toHaveURL(/\/checkout$/)
    await page.getByRole('button', { name: 'Confirmar compra' }).filter({ visible: true }).click()
    await expect(
      page.getByRole('heading', { name: 'Pagamento recusado' }).filter({ visible: true }),
    ).toBeVisible({ timeout: 15_000 })
  })

  test('recovers an order whose first response was lost', async ({ page }) => {
    await prepareCheckout(page, 'order-timeout-recovery')

    await page.getByRole('button', { name: 'Confirmar compra' }).filter({ visible: true }).click()

    await expect(page).toHaveURL(/\/orders\/ord_/)
    await expect(
      page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' }).filter({ visible: true }),
    ).toBeVisible({ timeout: 15_000 })
  })
})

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

async function login(page: Page, redirect = '/cart', email = demoEmail) {
  await page.goto(`/login?redirect=${encodeURIComponent(redirect)}`)
  const panel = page.locator('section[aria-labelledby="login-title"]')
  await panel.getByPlaceholder('Digite seu e-mail').fill(email)
  await panel.getByPlaceholder('Senha', { exact: true }).fill(demoPassword)
  await panel.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).not.toHaveURL(/\/login/)
}

async function addNftToCart(page: Page, nftId: string, name: string) {
  await page.goto(`/nfts/${nftId}`)
  const detail = page.locator('article').filter({ visible: true })
  await expect(detail.getByRole('heading', { name })).toBeVisible()
  await detail.getByRole('button', { name: /comprar/i }).first().click()
  const receiptRegion = page.getByRole('region', { name: 'Seus NFTs agora estão na sua carteira' })
  await expect(page.getByText(/Adicionado ao carrinho/i).or(receiptRegion)).toBeVisible()
}

async function addAuroraToCart(page: Page) {
  await addNftToCart(page, 'nft_01', 'Aurora Genesis')
}

async function startCheckout(page: Page, scenario = 'happy-path') {
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await selectScenario(page, scenario)
  await login(page)
  await addAuroraToCart(page)
  await page.goto('/checkout')
  await page.getByRole('button', { name: 'Confirmar compra' }).filter({ visible: true }).click()
  await expect(page).toHaveURL(/\/orders\/ord_/)
}

async function readOrderId(page: Page) {
  const orderId = /\/orders\/(ord_[^/?#]+)/.exec(page.url())?.[1]
  expect(orderId).toBeTruthy()
  return orderId as string
}

async function updateOrder(page: Page, orderId: string, status: string, txRef?: string) {
  const response = await page.evaluate(
    async ({ id, nextStatus, tx }) => {
      const result = await fetch('/api/__mock/events/order-updated', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ orderId: id, status: nextStatus, ...(tx ? { txRef: tx } : {}) }),
      })
      return { status: result.status, body: await result.text() }
    },
    { id: orderId, nextStatus: status, tx: txRef },
  )
  expect(response.status, `${orderId}: ${response.body}`).toBe(200)
}

test.describe('Order confirmation', () => {
  test('shows the immutable receipt snapshot for a confirmed order', async ({ page }) => {
    await startCheckout(page)

    await expect(page).toHaveURL(/\/orders\/ord_/)
    await expect(page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' })).toBeVisible()
    const receipt = page.getByRole('region', { name: 'Seus NFTs agora estão na sua carteira' })
    await expect(receipt.getByText('Aurora Genesis')).toBeVisible()
    await expect(receipt.getByText('ID do token: #0001')).toBeVisible()
    await expect(receipt.getByText('Carteira', { exact: true })).toBeVisible()
    await expect(receipt.getByText('Subtotal')).toBeVisible()
    await expect(receipt.getByText('Desconto do lançamento')).toBeVisible()
    await expect(receipt.getByText('Taxa de rede')).toBeVisible()
    await expect(receipt.getByText('Total', { exact: true }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Ver no Etherscan' })).toBeVisible()

    await page.goto('/checkout')
    await expect(page).toHaveURL(/\/checkout$/)
  })

  test('keeps recovering a pending order through polling and refresh', async ({ page }) => {
    await startCheckout(page, 'payment-pending')

    const orderId = await readOrderId(page)
    await updateOrder(page, orderId, 'pending')
    await page.goto(`/orders/${orderId}`)
    await expect(page.getByRole('heading', { name: 'Processando pagamento' })).toBeVisible()

    await updateOrder(page, orderId, 'confirmed', 'tx_confirmado')

    await expect(page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('tx_confirmado')).toBeVisible()
  })

  test('preserves items added after the order while only purchased items are removed', async ({ page }) => {
    await startCheckout(page, 'payment-pending')
    const orderId = await readOrderId(page)

    await addNftToCart(page, 'nft_02', 'Neon District Runner')
    await page.goto(`/orders/${orderId}`)
    await expect(page.getByText('Processando pagamento')).toBeVisible()
    await updateOrder(page, orderId, 'confirmed')

    await expect(page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' })).toBeVisible()
    await page.goto('/cart')
    const cartSection = page.getByRole('region', { name: 'Carrinho de NFTs' })
    await expect(cartSection.getByText('Neon District Runner')).toBeVisible()
    await expect(cartSection.getByText('Aurora Genesis')).toHaveCount(0)
  })

  test('shows a refused order and retries from checkout', async ({ page }) => {
    await startCheckout(page, 'payment-refused')

    await expect(page.getByRole('heading', { name: 'Pagamento recusado' })).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: 'Tentar novamente' }).click()
    await expect(page).toHaveURL(/\/checkout$/)
  })

  test('shows a safe state for an unknown order', async ({ page }) => {
    await page.goto('/')
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await selectScenario(page, 'happy-path')
    await login(page)

    await page.goto('/orders/ord_missing')
    await expect(page.getByText('Pedido não encontrado')).toBeVisible()
  })

  test('does not expose an order that belongs to another user', async ({ page }) => {
    await startCheckout(page)
    const orderId = await readOrderId(page)

    await page.evaluate(() => localStorage.removeItem('nft-marketplace:auth-token'))
    await page.goto('/')
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await login(page, '/cart', 'leo@example.com')
    await page.goto(`/orders/${orderId}`)
    await expect(page.getByText('Você não tem acesso a este pedido')).toBeVisible({ timeout: 15_000 })
  })
})

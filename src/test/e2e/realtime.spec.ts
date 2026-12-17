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

async function login(page: Page, email = demoEmail, redirect = '/cart') {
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
  await expect(page.getByText(/Adicionado ao carrinho/i).first()).toBeVisible()
}

async function startCheckout(page: Page, scenario = 'payment-pending') {
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await selectScenario(page, scenario)
  await login(page)
  await addNftToCart(page, 'nft_01', 'Aurora Genesis')
  await page.goto('/checkout')
  await page.getByRole('button', { name: 'Confirmar compra' }).filter({ visible: true }).click()
  await expect(page).toHaveURL(/\/orders\/ord_/)
}

async function readOrderId(page: Page) {
  const orderId = /\/orders\/(ord_[^/?#]+)/.exec(page.url())?.[1]
  expect(orderId).toBeTruthy()
  return orderId as string
}

async function publishNftUpdate(page: Page, body: Record<string, unknown>) {
  const response = await page.evaluate(async (payload) => {
    const result = await fetch('/api/__mock/events/nft-updated', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return { status: result.status, body: await result.text() }
  }, body)
  expect(response.status, response.body).toBe(200)
  return JSON.parse(response.body) as { event: { version: number } }
}

async function publishOrderUpdate(page: Page, body: Record<string, unknown>) {
  const response = await page.evaluate(async (payload) => {
    const result = await fetch('/api/__mock/events/order-updated', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return { status: result.status, body: await result.text() }
  }, body)
  expect(response.status, response.body).toBe(200)
}

test.describe('Realtime business updates', () => {
  test('updates NFT detail when nft.updated arrives over the real socket', async ({ page }) => {
    await page.goto('/')
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
    await selectScenario(page, 'happy-path')

    await page.goto('/nfts/nft_01')
    const detail = page.locator('article').filter({ visible: true })
    await expect(detail.getByRole('heading', { name: 'Aurora Genesis' })).toBeVisible()
    await expect(detail.getByText(/1\.19\s*ETH/).first()).toBeVisible()

    await publishNftUpdate(page, { nftId: 'nft_01', priceEth: '2.75' })

    await expect(detail.getByText(/2\.75\s*ETH/).first()).toBeVisible()
  })

  test('updates a pending order when order.updated arrives for the current user', async ({ page }) => {
    await startCheckout(page, 'payment-pending')
    const orderId = await readOrderId(page)

    await expect(page.getByRole('heading', { name: 'Processando pagamento' })).toBeVisible()
    await publishOrderUpdate(page, { orderId, status: 'confirmed', txRef: 'tx_realtime_confirmed' })

    await expect(page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' })).toBeVisible()
    await expect(page.getByText('tx_realtime_confirmed')).toBeVisible()
  })

  test('ignores order.updated for another user', async ({ page }) => {
    await startCheckout(page, 'payment-pending')
    const avaOrderId = await readOrderId(page)

    const leoOrder = await page.evaluate(async () => {
      const login = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'leo@example.com', password: 'password123' }),
      }).then((r) => r.json())
      const headers = {
        authorization: `Bearer ${login.session.token}`,
        'content-type': 'application/json',
      }
      const cart = await fetch('/api/cart', { headers }).then((r) => r.json())
      await fetch('/api/cart/items', {
        method: 'POST',
        headers,
        body: JSON.stringify({ nftId: 'nft_02', editionId: 'nft_02_ed_1', quantity: 1 }),
      })
      const quote = await fetch('/api/cart/quote', { method: 'POST', headers, body: JSON.stringify({}) }).then((r) => r.json())
      const order = await fetch('/api/orders', {
        method: 'POST',
        headers: { ...headers, 'idempotency-key': 'e2e-other-user-order' },
        body: JSON.stringify({
          cartId: cart.id,
          quoteVersion: quote.version,
          wallet: { address: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', network: 'Ethereum' },
        }),
      }).then((r) => r.json())
      return { orderId: order.id as string }
    })

    await publishOrderUpdate(page, { orderId: leoOrder.orderId, status: 'confirmed', txRef: 'tx_leo_should_not_leak' })

    await expect(page).toHaveURL(new RegExp(`/orders/${avaOrderId}`))
    await expect(page.getByRole('heading', { name: 'Processando pagamento' })).toBeVisible()
    await expect(page.getByText('tx_leo_should_not_leak')).toHaveCount(0)
  })

  test('reconciles a pending order after reconnect and does not regress a terminal state', async ({ page }) => {
    await startCheckout(page, 'payment-pending')
    const orderId = await readOrderId(page)
    await expect(page.getByRole('heading', { name: 'Processando pagamento' })).toBeVisible()

    await page.evaluate(async () => {
      type Socket = { connected: boolean; disconnect: () => void; connect: () => void; once: (e: string, cb: () => void) => void }
      type Harness = { connectSocket: () => Socket }
      const harness = (window as Window & { __mockHarness?: Harness }).__mockHarness
      if (!harness) throw new Error('missing harness')
      const socket = harness.connectSocket()
      // Disconnect the same socket instance (do not destroy singleton) so the
      // app lifecycle keeps its listeners and can reconcile on reconnect.
      socket.disconnect()
    })

    // While disconnected, confirm the order (DB updates; socket broadcast is missed).
    await publishOrderUpdate(page, { orderId, status: 'confirmed', txRef: 'tx_reconnected' })

    await page.evaluate(async () => {
      type Socket = { connected: boolean; connect: () => void; once: (e: string, cb: () => void) => void }
      type Harness = { connectSocket: () => Socket }
      const harness = (window as Window & { __mockHarness?: Harness }).__mockHarness
      if (!harness) throw new Error('missing harness')
      const socket = harness.connectSocket()
      if (!socket.connected) {
        socket.connect()
        await new Promise<void>((resolve, reject) => {
          const timeout = window.setTimeout(() => reject(new Error('socket reconnect timeout')), 3000)
          socket.once('connect', () => {
            window.clearTimeout(timeout)
            resolve()
          })
        })
      }
    })

    await expect(page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' })).toBeVisible()
    await expect(page.getByText('tx_reconnected')).toBeVisible()

    // A late pending event after terminal confirmation must not regress the UI.
    await publishOrderUpdate(page, { orderId, status: 'pending' })
    await expect(page.getByRole('heading', { name: 'Seus NFTs agora estão na sua carteira' })).toBeVisible()
    await expect(page.getByText('tx_reconnected')).toBeVisible()
  })
})

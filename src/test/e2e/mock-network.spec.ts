import { expect, test } from '@playwright/test'

test('resetting to a scenario preserves that scenario after refresh', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))

  const selectedResponse = await page.evaluate(async () => {
    const response = await fetch('/api/__mock/reset', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ scenario: 'empty' }),
    })
    return { status: response.status, body: await response.text() }
  })
  expect(selectedResponse.status, selectedResponse.body).toBe(200)
  const selected = JSON.parse(selectedResponse.body)
  expect(selected.scenario).toBe('empty')

  await page.reload()
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  const afterRefresh = await page.evaluate(async () => {
    const response = await fetch('/api/__mock/status')
    return response.json()
  })

  expect(afterRefresh.scenario).toBe('empty')
  expect(afterRefresh.counts.nfts).toBe(12)
})

test('mock session and cart data persist across a browser refresh', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))

  const token = await page.evaluate(async () => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'ava@example.com', password: 'password123' }),
    })
    const result = await response.json()
    return result.session.token as string
  })
  const addResponse = await page.evaluate(async (sessionToken) => {
    const response = await fetch('/api/cart/items', {
      method: 'POST',
      headers: { authorization: `Bearer ${sessionToken}`, 'content-type': 'application/json' },
      body: JSON.stringify({ nftId: 'nft_01', editionId: 'nft_01_ed_1', quantity: 2 }),
    })
    return response.status
  }, token)
  expect(addResponse).toBe(200)

  await page.reload()
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  const restored = await page.evaluate(async (sessionToken) => {
    const headers = { authorization: `Bearer ${sessionToken}` }
    const [cartResponse, profileResponse] = await Promise.all([
      fetch('/api/cart', { headers }),
      fetch('/api/profile', { headers }),
    ])
    return {
      cartStatus: cartResponse.status,
      cart: await cartResponse.json(),
      profileStatus: profileResponse.status,
      profile: await profileResponse.json(),
    }
  }, token)

  expect(restored.cartStatus).toBe(200)
  expect(restored.cart.items).toMatchObject([{ nftId: 'nft_01', quantity: 2 }])
  expect(restored.profileStatus).toBe(200)
  expect(restored.profile.userId).toBe('usr_ava')
})

test('REST handlers return contract-shaped data and isolate authenticated users', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))

  const result = await page.evaluate(async () => {
    const readJson = async (response: Response) => ({ status: response.status, body: await response.json() })
    const [catalog, invalidCatalog, anonymousFavorites, avaLogin, leoLogin] = await Promise.all([
      fetch('/api/nfts').then(readJson),
      fetch('/api/nfts?sort=unknown').then(readJson),
      fetch('/api/favorites').then(readJson),
      fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'ava@example.com', password: 'password123' }),
      }).then(readJson),
      fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'leo@example.com', password: 'password123' }),
      }).then(readJson),
    ])

    const avaToken = avaLogin.body.session.token as string
    const leoToken = leoLogin.body.session.token as string
    const [avaFavorites, leoFavorites, avaProfile, leoProfile, avaWallets, leoWallets] = await Promise.all([
      fetch('/api/favorites', { headers: { authorization: `Bearer ${avaToken}` } }).then(readJson),
      fetch('/api/favorites', { headers: { authorization: `Bearer ${leoToken}` } }).then(readJson),
      fetch('/api/profile', { headers: { authorization: `Bearer ${avaToken}` } }).then(readJson),
      fetch('/api/profile', { headers: { authorization: `Bearer ${leoToken}` } }).then(readJson),
      fetch('/api/wallets', { headers: { authorization: `Bearer ${avaToken}` } }).then(readJson),
      fetch('/api/wallets', { headers: { authorization: `Bearer ${leoToken}` } }).then(readJson),
    ])
    await fetch('/api/__mock/session/expire', { method: 'POST' })
    const expiredSession = await fetch('/api/auth/session', {
      headers: { authorization: `Bearer ${avaToken}` },
    }).then(readJson)

    return {
      catalog,
      invalidCatalog,
      anonymousFavorites,
      avaFavorites,
      leoFavorites,
      avaProfile,
      leoProfile,
      avaWallets,
      leoWallets,
      expiredSession,
    }
  })

  expect(result.catalog.status).toBe(200)
  expect(result.catalog.body.total).toBe(12)
  expect(result.catalog.body.items[0].priceEth).toMatch(/^\d+(\.\d+)?$/)
  expect(result.invalidCatalog.status).toBe(400)
  expect(result.invalidCatalog.body.error.code).toBe('VALIDATION_ERROR')
  expect(result.anonymousFavorites.status).toBe(401)
  expect(result.anonymousFavorites.body.error.code).toBe('UNAUTHORIZED')
  expect(result.avaProfile.body.userId).toBe('usr_ava')
  expect(result.leoProfile.body.userId).toBe('usr_leo')
  expect(result.avaWallets.body.items.map((wallet: { userId: string }) => wallet.userId)).toEqual(['usr_ava'])
  expect(result.leoWallets.body.items.map((wallet: { userId: string }) => wallet.userId)).toEqual(['usr_leo', 'usr_leo'])
  expect(result.avaFavorites.body.items.map((nft: { id: string }) => nft.id)).toEqual(['nft_01', 'nft_03'])
  expect(result.leoFavorites.body.items.map((nft: { id: string }) => nft.id)).toEqual(['nft_02'])
  expect(result.expiredSession.status).toBe(401)
  expect(result.expiredSession.body.error.code).toBe('UNAUTHORIZED')
})

test('scenario controls reproduce empty and transient-failure responses', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  // The app loads after MSW is ready, so wait for its initial catalog queries
  // before switching scenarios. Otherwise those in-flight requests consume the
  // deterministic failure counters and shift the expected statuses.
  await page.waitForLoadState('networkidle')

  const results = await page.evaluate(async () => {
    const selectScenario = async (scenario: string) => {
      const response = await fetch('/api/__mock/scenario', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ scenario }),
      })
      return response.json()
    }
    const emptyScenario = await selectScenario('empty')
    const emptyCatalog = await fetch('/api/nfts').then((response) => response.json())
    await selectScenario('network-flaky')
    const flakyResponses: number[] = []
    for (let index = 0; index < 3; index += 1) {
      flakyResponses.push(await fetch('/api/nfts').then((response) => response.status))
    }
    const cartNetworkResponses: Array<number | 'network-error'> = []
    for (let index = 0; index < 2; index += 1) {
      try {
        const response = await fetch('/api/cart')
        cartNetworkResponses.push(response.status)
      } catch {
        cartNetworkResponses.push('network-error')
      }
    }
    return { emptyScenario, emptyCatalog, flakyResponses, cartNetworkResponses }
  })

  expect(results.emptyScenario.scenario).toBe('empty')
  expect(results.emptyCatalog.total).toBe(0)
  expect(results.flakyResponses).toEqual([200, 200, 503])
  expect(results.cartNetworkResponses).toEqual([200, 'network-error'])
})

test('cart quote uses decimal strings and order creation is idempotent and user-scoped', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))

  const result = await page.evaluate(async () => {
    const json = async (response: Response) => ({ status: response.status, body: await response.json() })
    const avaLogin = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'ava@example.com', password: 'password123' }),
    }).then((response) => response.json())
    const leoLogin = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'leo@example.com', password: 'password123' }),
    }).then((response) => response.json())
    const avaHeaders = { authorization: `Bearer ${avaLogin.session.token}`, 'content-type': 'application/json' }
    const leoHeaders = { authorization: `Bearer ${leoLogin.session.token}` }
    const cart = await fetch('/api/cart', { headers: avaHeaders }).then((response) => response.json())
    const addedCart = await fetch('/api/cart/items', {
      method: 'POST',
      headers: avaHeaders,
      body: JSON.stringify({ nftId: 'nft_01', editionId: 'nft_01_ed_1', quantity: 2 }),
    }).then((response) => response.json())
    const quote = await fetch('/api/cart/quote', {
      method: 'POST',
      headers: avaHeaders,
      body: JSON.stringify({ couponCode: 'WELCOME10' }),
    }).then((response) => response.json())
    const orderPayload = {
      cartId: cart.id,
      quoteVersion: quote.version,
      couponCode: 'WELCOME10',
      wallet: { address: '0xA11CE', network: 'Ethereum' },
    }
    const createOrder = () =>
      fetch('/api/orders', {
        method: 'POST',
        headers: { ...avaHeaders, 'idempotency-key': 'e2e-order-key' },
        body: JSON.stringify(orderPayload),
      }).then(json)
    const firstOrder = await createOrder()
    const duplicateOrder = await createOrder()
    const conflictingOrder = await fetch('/api/orders', {
      method: 'POST',
      headers: { ...avaHeaders, 'idempotency-key': 'e2e-order-key' },
      body: JSON.stringify({ ...orderPayload, wallet: { address: '0xA11CE', network: 'Polygon' } }),
    }).then(json)
    const otherUserOrder = await fetch(`/api/orders/${firstOrder.body.id}`, { headers: leoHeaders }).then(json)
    return { addedCart, quote, firstOrder, duplicateOrder, conflictingOrder, otherUserOrder }
  })

  expect(result.addedCart.items).toHaveLength(1)
  expect(result.quote).toMatchObject({
    subtotalEth: '2.38',
    discountEth: '0.238',
    networkFeeEth: '0.0025',
    totalEth: '2.1445',
    currency: 'ETH',
  })
  expect(result.firstOrder.status).toBe(201)
  expect(result.duplicateOrder.status).toBe(201)
  expect(result.duplicateOrder.body.id).toBe(result.firstOrder.body.id)
  expect(result.conflictingOrder.status).toBe(409)
  expect(result.conflictingOrder.body.error.code).toBe('CONFLICT')
  expect(result.otherUserOrder.status).toBe(403)
})

test('order creation reserves stock against quotes issued before availability changed', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))

  const result = await page.evaluate(async () => {
    const update = await fetch('/api/__mock/events/nft-updated', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nftId: 'nft_01', editionId: 'nft_01_ed_1', availableQty: 1 }),
    })
    if (!update.ok) throw new Error(`Inventory setup failed with ${update.status}`)

    const login = async (email: string) =>
      fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password: 'password123' }),
      }).then((response) => response.json())
    const [ava, leo] = await Promise.all([login('ava@example.com'), login('leo@example.com')])
    const prepareCheckout = async (token: string, key: string) => {
      const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' }
      const cart = await fetch('/api/cart', { headers }).then((response) => response.json())
      await fetch('/api/cart/items', {
        method: 'POST',
        headers,
        body: JSON.stringify({ nftId: 'nft_01', editionId: 'nft_01_ed_1', quantity: 1 }),
      })
      const quote = await fetch('/api/cart/quote', {
        method: 'POST',
        headers,
        body: JSON.stringify({}),
      }).then((response) => response.json())
      return () => fetch('/api/orders', {
        method: 'POST',
        headers: { ...headers, 'idempotency-key': key },
        body: JSON.stringify({
          cartId: cart.id,
          quoteVersion: quote.version,
          wallet: { address: `0x${key}`, network: 'Ethereum' },
        }),
      })
    }

    // Both quotes capture the single remaining edition before either order is submitted.
    const submitAva = await prepareCheckout(ava.session.token, 'ava-reservation')
    const submitLeo = await prepareCheckout(leo.session.token, 'leo-reservation')
    const avaOrder = await submitAva()
    const leoOrder = await submitLeo()
    return {
      avaStatus: avaOrder.status,
      leoStatus: leoOrder.status,
      leoError: await leoOrder.json(),
    }
  })

  expect(result.avaStatus).toBe(201)
  expect(result.leoStatus).toBe(409)
  expect(result.leoError.error.code).toBe('CONFLICT')
})

test('order timeout scenario recovers the pending order with the same idempotency key', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))

  const result = await page.evaluate(async () => {
    const select = await fetch('/api/__mock/scenario', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ scenario: 'order-timeout-recovery' }),
    })
    if (!select.ok) throw new Error(`Scenario selection failed with ${select.status}`)
    const login = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'ava@example.com', password: 'password123' }),
    }).then((response) => response.json())
    const headers = { authorization: `Bearer ${login.session.token}`, 'content-type': 'application/json' }
    const cart = await fetch('/api/cart', { headers }).then((response) => response.json())
    await fetch('/api/cart/items', {
      method: 'POST',
      headers,
      body: JSON.stringify({ nftId: 'nft_01', editionId: 'nft_01_ed_1', quantity: 1 }),
    })
    const quote = await fetch('/api/cart/quote', {
      method: 'POST',
      headers,
      body: JSON.stringify({}),
    }).then((response) => response.json())
    const payload = { cartId: cart.id, quoteVersion: quote.version, wallet: { address: '0xA11CE', network: 'Ethereum' } }
    const submit = () =>
      fetch('/api/orders', {
        method: 'POST',
        headers: { ...headers, 'idempotency-key': 'e2e-timeout-key' },
        body: JSON.stringify(payload),
      })
    let firstAttemptFailed = false
    try {
      await submit()
    } catch {
      firstAttemptFailed = true
    }
    const recovered = await submit()
    const order = await recovered.json()
    const fetched = await fetch(`/api/orders/${order.id}`, { headers }).then((response) => response.json())
    return { firstAttemptFailed, status: recovered.status, order, fetched }
  })

  expect(result.firstAttemptFailed).toBe(true)
  expect(result.status).toBe(201)
  expect(result.fetched.id).toBe(result.order.id)
  expect(result.fetched.idempotencyKey).toBe('e2e-timeout-key')
})

test('MSW Socket.IO binding delivers nft.updated through the real client', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await page.waitForFunction(() => Boolean((window as Window & { __mockHarness?: unknown }).__mockHarness))

  const receivedEvent = await page.evaluate(async () => {
    type MockHarness = {
      connectSocket: () => {
        connected: boolean
        once: (event: string, callback: (...args: unknown[]) => void) => void
        on: (event: string, callback: (payload: unknown) => void) => void
        disconnect: () => void
      }
    }
    const harness = (window as Window & { __mockHarness?: MockHarness }).__mockHarness
    if (!harness) throw new Error('E2E socket harness is unavailable')

    const socket = harness.connectSocket()
    const eventPromise = new Promise<unknown>((resolve, reject) => {
      const timeout = window.setTimeout(() => reject(new Error('Timed out waiting for nft.updated')), 3_000)
      socket.on('nft.updated', (event) => {
        window.clearTimeout(timeout)
        socket.disconnect()
        resolve(event)
      })
    })
    const connection = socket.connected
      ? { connected: true, error: undefined }
      : await new Promise<{ connected: boolean; error?: string }>((resolve) => {
          const timeout = window.setTimeout(() => resolve({ connected: false, error: 'connection timeout' }), 2_000)
          socket.once('connect', () => {
            window.clearTimeout(timeout)
            resolve({ connected: true })
          })
          socket.once('connect_error', (error) => {
            window.clearTimeout(timeout)
            resolve({ connected: false, error: String(error) })
          })
        })
    if (!connection.connected) {
      socket.disconnect()
      return { connection, event: null }
    }

    const response = await fetch('/api/__mock/events/nft-updated', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nftId: 'nft_01', priceEth: '1.25' }),
    })
    if (!response.ok) throw new Error(`Event trigger failed with ${response.status}`)
    return { connection, event: await eventPromise }
  })

  expect(receivedEvent.connection, JSON.stringify(receivedEvent.connection)).toMatchObject({ connected: true })
  expect(receivedEvent.event).toMatchObject({
    id: 'evt_nft_nft_01_1',
    type: 'nft.updated',
    version: 1,
    resource: { kind: 'nft', nftId: 'nft_01' },
    payload: { priceEth: '1.25' },
  })
})

import { expect, test, type Page } from '@playwright/test'

function isMobile(page: Page) {
  return (page.viewportSize()?.width ?? 1440) < 640
}

async function openAuthDialog(page: Page) {
  if (isMobile(page)) {
    await page.getByRole('button', { name: 'Entrar ou criar conta' }).click()
    return
  }

  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
}

async function openSignupDialog(page: Page) {
  await openAuthDialog(page)
  await page
    .getByRole('dialog')
    .getByRole('tab', { name: 'Criar conta' })
    .click()
}

async function fillSignup(
  page: Page,
  email: string,
  password = 'password123',
) {
  const dialog = page.getByRole('dialog')
  await dialog.getByPlaceholder('Nome de usuário').fill('Nova Pessoa')
  await dialog.getByPlaceholder('Digite seu e-mail').fill(email)
  await dialog.getByPlaceholder('Senha', { exact: true }).fill(password)
  await dialog.getByPlaceholder('Confirmar senha').fill(password)
}

test.describe('signup modal', () => {
  test('opens from the header or mobile navigation on the login tab', async ({
    page,
  }) => {
    await page.goto('/')
    await openAuthDialog(page)

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('tab', { name: 'Entrar' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(dialog.getByRole('tab', { name: 'Criar conta' })).toHaveAttribute(
      'aria-selected',
      'false',
    )
    await expect(dialog.getByPlaceholder('Digite seu e-mail')).toBeVisible()

    if (!isMobile(page)) {
      const box = await dialog.boundingBox()
      expect(box?.width).toBe(500)
      expect(box?.height).toBe(600)
    }
  })

  test('switches between Entrar and Criar conta tabs', async ({ page }) => {
    await page.goto('/')
    await openAuthDialog(page)
    const dialog = page.getByRole('dialog')

    await dialog.getByRole('tab', { name: 'Criar conta' }).click()
    await expect(dialog.getByPlaceholder('Nome de usuário')).toBeVisible()

    await dialog.getByRole('tab', { name: 'Entrar' }).click()
    await expect(
      dialog.getByRole('button', { name: 'Esqueceu a senha?' }),
    ).toBeVisible()
  })

  test('validates required fields before submitting', async ({ page }) => {
    await page.goto('/')
    await openSignupDialog(page)
    const dialog = page.getByRole('dialog')

    await dialog.getByRole('button', { name: 'Criar conta' }).click()

    await expect(dialog.getByText('Informe seu nome')).toBeVisible()
    await expect(dialog.getByText('Informe um e-mail válido')).toBeVisible()
    await expect(
      dialog.getByText('A senha deve ter pelo menos 8 caracteres'),
    ).toBeVisible()
    await expect(dialog.getByText('Confirme sua senha')).toBeVisible()
  })

  test('grows instead of scrolling internally when validation errors appear', async ({
    page,
  }) => {
    await page.goto('/')
    await openSignupDialog(page)

    const dialog = page.getByRole('dialog')
    const before = await dialog.boundingBox()
    await dialog.getByRole('button', { name: 'Criar conta' }).click()
    await expect(dialog.getByText('Informe seu nome')).toBeVisible()

    const after = await dialog.boundingBox()
    expect(after?.height).toBeGreaterThan(before?.height ?? 0)

    const body = dialog.locator('[data-slot="auth-dialog-body"]')
    const hasInternalScroll = await body.evaluate(
      (element) => element.scrollHeight > element.clientHeight + 1,
    )
    expect(hasInternalScroll).toBe(false)
  })

  test('creates an account, logs in and keeps the session after refresh', async ({
    page,
  }) => {
    await page.goto('/')
    await openSignupDialog(page)

    const email = `nova-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`
    await fillSignup(page, email)
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', { name: 'Criar conta' }).click()

    await expect(page.getByText('Conta criada com sucesso.')).toBeVisible()
    await expect(dialog).toBeHidden()

    if (isMobile(page)) {
      await expect(page.getByRole('button', { name: 'Abrir perfil' })).toBeVisible()
    } else {
      await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible()
    }

    await page.reload()
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))

    if (isMobile(page)) {
      await expect(page.getByRole('button', { name: 'Abrir perfil' })).toBeVisible()
    } else {
      await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible()
    }
  })

  test('maps an existing email conflict to the email field', async ({ page }) => {
    await page.goto('/')
    await openSignupDialog(page)

    await fillSignup(page, 'ava@example.com')
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', { name: 'Criar conta' }).click()

    await expect(
      dialog.getByText('Este e-mail já está cadastrado.'),
    ).toBeVisible()
    await expect(dialog.getByPlaceholder('Digite seu e-mail')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    await expect(dialog).toBeVisible()
  })

  test('social buttons explain that the provider is unavailable', async ({
    page,
  }) => {
    await page.goto('/')
    await openAuthDialog(page)

    await page.getByRole('button', { name: 'Continuar com Google' }).click()
    await expect(
      page.getByText('O login com Google estará disponível em breve.'),
    ).toBeVisible()
  })

  test('shows the unavailable-provider toast at the bottom-right', async ({
    page,
  }) => {
    await page.goto('/')
    await openAuthDialog(page)

    await page.getByRole('button', { name: 'Continuar com Google' }).click()
    const toast = page
      .locator('[data-sonner-toast]')
      .filter({ hasText: 'O login com Google estará disponível em breve.' })
    await expect(toast).toBeVisible()

    const box = await toast.boundingBox()
    const viewport = page.viewportSize()
    expect(box).not.toBeNull()
    expect(viewport).not.toBeNull()
    if (!box || !viewport) return

    expect(box.x + box.width).toBeGreaterThan(viewport.width * 0.6)
    expect(box.y).toBeGreaterThan(viewport.height * 0.5)
  })

  test('closes with Escape and returns focus to the trigger', async ({ page }) => {
    await page.goto('/')
    await openAuthDialog(page)

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()

    if (isMobile(page)) {
      await expect(
        page.getByRole('button', { name: 'Entrar ou criar conta' }),
      ).toBeFocused()
    } else {
      await expect(
        page.getByRole('button', { name: 'Entrar', exact: true }),
      ).toBeFocused()
    }
  })

  test('does not overflow horizontally on mobile', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium-mobile')
    await page.goto('/')
    await openAuthDialog(page)

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    const box = await dialog.boundingBox()
    const viewport = page.viewportSize()
    expect(box?.width).toBeLessThanOrEqual(390)
    expect(viewport).not.toBeNull()
    if (box && viewport) {
      expect(box.x).toBeGreaterThanOrEqual(8)
      expect(viewport.width - (box.x + box.width)).toBeGreaterThanOrEqual(8)
    }

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
    expect(hasHorizontalOverflow).toBe(false)
  })

  test('direct /signup route renders the shared signup form', async ({ page }) => {
    await page.goto('/signup')

    await expect(
      page.getByRole('heading', { name: 'Criar conta' }),
    ).toBeVisible()
    await expect(page.getByPlaceholder('Nome de usuário')).toBeVisible()
    await expect(page.getByPlaceholder('Confirmar senha')).toBeVisible()
  })

  test('direct /signup creates the account and returns to the marketplace', async ({
    page,
  }) => {
    await page.goto('/signup')

    const email = `direto-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`
    const form = page.getByRole('region', { name: 'Criar conta' })
    await form.getByPlaceholder('Nome de usuário').fill('Pessoa Direta')
    await form.getByPlaceholder('Digite seu e-mail').fill(email)
    await form.getByPlaceholder('Senha', { exact: true }).fill('password123')
    await form.getByPlaceholder('Confirmar senha').fill('password123')
    await page.getByRole('button', { name: 'Criar conta' }).click()

    await expect(page.getByText('Conta criada com sucesso.')).toBeVisible()
    await expect(page).toHaveURL(/\/\?page=1$/)

    if (isMobile(page)) {
      await expect(page.getByRole('button', { name: 'Abrir perfil' })).toBeVisible()
    } else {
      await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible()
    }
  })
})

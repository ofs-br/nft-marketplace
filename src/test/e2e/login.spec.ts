import { expect, test, type Page } from '@playwright/test'

function isMobile(page: Page) {
  return (page.viewportSize()?.width ?? 1440) < 640
}

async function openLoginDialog(page: Page) {
  if (isMobile(page)) {
    await page.getByRole('button', { name: 'Entrar ou criar conta' }).click()
    return
  }

  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
}

async function fillLogin(page: Page, email: string, password: string) {
  const dialog = page.getByRole('dialog')
  await dialog.getByPlaceholder('Digite seu e-mail').fill(email)
  await dialog.getByPlaceholder('Senha', { exact: true }).fill(password)
}

test.describe('login modal', () => {
  test('opens on the login tab with the compact height', async ({ page }) => {
    await page.goto('/')
    await openLoginDialog(page)

    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('tab', { name: 'Entrar' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(
      dialog.getByText(
        'Entre para gerenciar sua carteira, coleção e perfil de criador.',
      ),
    ).toBeVisible()
    await expect(dialog.getByPlaceholder('Digite seu e-mail')).toBeVisible()

    if (!isMobile(page)) {
      const box = await dialog.boundingBox()
      expect(box?.width).toBe(500)
      expect(box?.height).toBe(600)
    }
  })

  test('shows an inline error for invalid credentials', async ({ page }) => {
    await page.goto('/')
    await openLoginDialog(page)

    await fillLogin(page, 'ava@example.com', 'wrong-password')
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', { name: 'Entrar' }).click()

    await expect(dialog.getByText('E-mail ou senha incorretos.')).toBeVisible()
    await expect(dialog).toBeVisible()
  })

  test('logs in a demo user and keeps the session after refresh', async ({
    page,
  }) => {
    await page.goto('/')
    await openLoginDialog(page)

    await fillLogin(page, 'ava@example.com', 'password123')
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', { name: 'Entrar' }).click()

    await expect(page.getByText('Login realizado com sucesso.')).toBeVisible()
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

  test('explains that password recovery is not available yet', async ({
    page,
  }) => {
    await page.goto('/')
    await openLoginDialog(page)

    await page.getByRole('dialog').getByRole('button', {
      name: 'Esqueceu a senha?',
    }).click()

    await expect(
      page.getByText('A recuperação de senha estará disponível em breve.'),
    ).toBeVisible()
  })

  test('direct /login returns to the redirect target on desktop and home on mobile', async ({ page }) => {
    await page.goto('/login?redirect=%2Fprofile')

    const panel = page.locator('section[aria-labelledby="login-title"]')
    await expect(panel.getByRole('heading', { name: 'Entrar' })).toBeVisible()

    await panel.getByPlaceholder('Digite seu e-mail').fill('ava@example.com')
    await panel.getByPlaceholder('Senha', { exact: true }).fill('password123')
    await panel.getByRole('button', { name: 'Entrar' }).click()

    if (isMobile(page)) {
      await expect(page).toHaveURL(/\/\?page=1$/)
    } else {
      await expect(page).toHaveURL(/\/profile$/)
      await expect(page.getByRole('heading', { name: 'Perfil do colecionador' })).toBeVisible()
    }
  })

  test('direct /login ignores an external redirect target', async ({ page }) => {
    await page.goto('/login?redirect=https%3A%2F%2Fevil.example')

    const panel = page.locator('section[aria-labelledby="login-title"]')
    await panel.getByPlaceholder('Digite seu e-mail').fill('ava@example.com')
    await panel.getByPlaceholder('Senha', { exact: true }).fill('password123')
    await panel.getByRole('button', { name: 'Entrar' }).click()

    await expect(page).toHaveURL(/\/\?page=1$/)
  })
})

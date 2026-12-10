import { expect, test, type Page } from '@playwright/test'

const demoEmail = 'ava@example.com'
const demoPassword = 'password123'
const primaryAddress = '0xA11CE00000000000000000000000000000000001'

async function login(page: Page) {
  await page.goto('/login?redirect=%2Fprofile')
  const panel = page.locator('section[aria-labelledby="login-title"]')
  await panel.getByPlaceholder('Digite seu e-mail').fill(demoEmail)
  await panel.getByPlaceholder('Senha', { exact: true }).fill(demoPassword)
  await panel.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).not.toHaveURL(/\/login/)
}

async function openProfile(page: Page) {
  await login(page)
  await page.goto('/profile')
  await expect(
    page.getByRole('heading', { name: 'Perfil do colecionador' }),
  ).toBeVisible()
}

async function openWallets(page: Page) {
  await login(page)
  await page.goto('/wallets')
  await expect(page.getByRole('heading', { name: 'Carteiras', level: 1 })).toBeVisible()
}

test.describe('collector account', () => {
  test('edits the profile and keeps the data after reload', async ({ page }) => {
    await openProfile(page)

    const name = page.getByLabel(/Nome de exibição/)
    await expect(name).toHaveValue('Ava Chen')
    await name.fill('Ava Chen Editada')

    await page.getByRole('button', { name: 'Salvar', exact: true }).click()
    await expect(page.getByText('Perfil atualizado.')).toBeVisible()

    await page.reload()
    await expect(
      page.getByRole('heading', { name: 'Perfil do colecionador' }),
    ).toBeVisible()
    await expect(page.getByLabel(/Nome de exibição/)).toHaveValue(
      'Ava Chen Editada',
    )
  })

  test('validates required profile fields inline', async ({ page }) => {
    await openProfile(page)

    const name = page.getByLabel(/Nome de exibição/)
    await name.fill('')
    await page.getByRole('button', { name: 'Salvar', exact: true }).click()

    await expect(page.getByText('Informe o nome de exibição')).toBeVisible()
    await expect(name).toHaveAttribute('aria-invalid', 'true')
    await expect(name).toBeFocused()
  })

  test('changes the password, clears the fields and keeps the session', async ({
    page,
  }) => {
    await openProfile(page)

    await page.getByLabel('Senha atual', { exact: true }).fill(demoPassword)
    await page.getByLabel('Nova senha', { exact: true }).fill('newpassword123')
    await page
      .getByLabel('Confirmar nova senha', { exact: true })
      .fill('newpassword123')

    await page.getByRole('button', { name: 'Salvar', exact: true }).click()
    await expect(page.getByText('Senha alterada.')).toBeVisible()

    await expect(
      page.getByLabel('Senha atual', { exact: true }),
    ).toHaveValue('')
    await expect(
      page.getByLabel('Nova senha', { exact: true }),
    ).toHaveValue('')

    await page.reload()
    await expect(
      page.getByRole('heading', { name: 'Perfil do colecionador' }),
    ).toBeVisible()
  })

  test('saves the primary wallet and persists the nickname', async ({
    page,
  }) => {
    await openWallets(page)

    const address = page.getByLabel(/Endereço da carteira/)
    await expect(address).toHaveValue(primaryAddress)

    const nickname = page.getByLabel(/Apelido da carteira/)
    await expect(nickname).toHaveValue('Principal')
    await nickname.fill('Carteira principal editada')

    await page.getByRole('button', { name: 'Salvar carteira' }).click()
    await expect(page.getByText('Carteira salva.')).toBeVisible()

    await page.reload()
    await expect(page.getByLabel(/Apelido da carteira/)).toHaveValue(
      'Carteira principal editada',
    )
  })

  test('rejects a wallet address that does not match the network', async ({
    page,
  }) => {
    await openWallets(page)

    await page.getByLabel(/Endereço da carteira/).fill('not-a-wallet')
    await page.getByRole('button', { name: 'Salvar carteira' }).click()

    await expect(
      page.getByText(/endereço Ethereum\/Polygon válido/i),
    ).toBeVisible()
  })

  test('adds a secondary wallet equal to the primary one', async ({ page }) => {
    await openWallets(page)

    await expect(
      page.getByText('Você ainda não adicionou uma carteira secundária.'),
    ).toBeVisible()

    await page.getByRole('button', { name: 'Adicionar', exact: true }).first().click()
    await expect(page.getByRole('button', { name: 'Salvar carteira' })).toHaveCount(2)

    const sameAsPrimary = page.getByRole('radio', {
      name: 'Igual à carteira principal',
    })
    await sameAsPrimary.check()

    const secondaryAddress = page.getByLabel(/Endereço da carteira/).nth(1)
    await expect(secondaryAddress).toBeDisabled()
    await expect(secondaryAddress).toHaveValue(primaryAddress)

    await page.getByRole('button', { name: 'Salvar carteira' }).last().click()

    await expect(page.getByText('Carteira salva.')).toBeVisible()
    await expect(
      page.getByText('Você ainda não adicionou uma carteira secundária.'),
    ).toBeHidden()
    await expect(page.getByText('Secundária', { exact: true })).toBeVisible()
  })
})

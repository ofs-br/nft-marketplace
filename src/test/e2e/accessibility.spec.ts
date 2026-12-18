import { expect, test } from '@playwright/test'

test('skip link is the first focusable element and jumps to main content', async ({ page }) => {
  await page.goto('/')
  const skip = page.getByRole('link', { name: 'Pular para o conteúdo' })
  // O app é montado depois do MSW (docs/architecture.md); esperar o shell antes de tabular.
  await expect(skip).toBeAttached()
  await page.keyboard.press('Tab')
  await expect(skip).toBeFocused()
  await expect(skip).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()
})

test('document language and visible error copy are pt-BR', async ({ page }) => {
  await page.goto('/rota-inexistente')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.getByRole('heading', { name: /página não encontrada/i })).toBeVisible()
  await expect(page.getByText(/não encontrada|não existe/i).first()).toBeVisible()
})

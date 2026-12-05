import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LoginForm } from '@/features/auth/components/login-form'
import {
  INVALID_CREDENTIALS_MESSAGE,
  applyLoginError,
} from '@/features/auth/login-errors'

afterEach(cleanup)

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <LoginForm />
    </QueryClientProvider>,
  )
}

describe('LoginForm', () => {
  it('renders the Pencil placeholders with accessible labels', () => {
    renderForm()

    expect(screen.getByPlaceholderText('Digite seu e-mail')).toBeDefined()
    expect(screen.getByPlaceholderText('Senha')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeDefined()
    expect(
      screen.getByRole('button', { name: 'Esqueceu a senha?' }),
    ).toBeDefined()
  })

  it('shows field errors when submitted empty', async () => {
    renderForm()

    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    await waitFor(() => {
      expect(screen.getByText('Informe um e-mail válido')).toBeDefined()
      expect(screen.getByText('Informe sua senha')).toBeDefined()
    })
  })

  it('toggles password visibility', () => {
    renderForm()
    const password = screen.getByLabelText('Senha')

    expect(password.getAttribute('type')).toBe('password')
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar senha' }))
    expect(password.getAttribute('type')).toBe('text')
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar senha' }))
    expect(password.getAttribute('type')).toBe('password')
  })
})

describe('applyLoginError', () => {
  it('returns the invalid-credentials message for 401 responses', () => {
    const message = applyLoginError(
      {
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'Invalid email or password',
        isTransient: false,
        isAuthExpired: false,
      },
      vi.fn(),
    )

    expect(message).toBe(INVALID_CREDENTIALS_MESSAGE)
    expect(message).toBe('E-mail ou senha incorretos.')
  })

  it('maps validation details back to the field', () => {
    const setError = vi.fn()

    const message = applyLoginError(
      {
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: [{ field: 'email', message: 'Invalid email' }],
        isTransient: false,
        isAuthExpired: false,
      },
      setError,
    )

    expect(message).toBeNull()
    expect(setError).toHaveBeenCalledWith('email', {
      type: 'server',
      message: 'Informe um e-mail válido.',
    })
  })

  it('returns a retryable message for transient failures', () => {
    const message = applyLoginError(
      {
        status: 503,
        code: 'TRANSIENT_ERROR',
        message: 'Service unavailable',
        isTransient: true,
        isAuthExpired: false,
      },
      vi.fn(),
    )

    expect(message).toBe(
      'Não foi possível entrar. Verifique sua conexão e tente novamente.',
    )
  })
})

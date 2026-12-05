import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { applySignupError } from '@/features/auth/auth-errors'
import { SignupForm } from '@/features/auth/components/signup-form'

afterEach(cleanup)

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <SignupForm />
    </QueryClientProvider>,
  )
}

function fillSignupForm({
  password = 'password123',
  confirmPassword = 'password123',
}: {
  password?: string
  confirmPassword?: string
} = {}) {
  fireEvent.change(screen.getByLabelText('Nome de usuário'), {
    target: { value: 'Ava Chen' },
  })
  fireEvent.change(screen.getByLabelText('E-mail'), {
    target: { value: 'ava@example.com' },
  })
  fireEvent.change(screen.getByLabelText('Senha'), {
    target: { value: password },
  })
  fireEvent.change(screen.getByLabelText('Confirmar senha'), {
    target: { value: confirmPassword },
  })
}

describe('SignupForm', () => {
  it('renders the Pencil placeholders with accessible labels', () => {
    renderForm()

    expect(screen.getByPlaceholderText('Nome de usuário')).toBeDefined()
    expect(screen.getByPlaceholderText('Digite seu e-mail')).toBeDefined()
    expect(screen.getByPlaceholderText('Senha')).toBeDefined()
    expect(screen.getByPlaceholderText('Confirmar senha')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Criar conta' })).toBeDefined()
  })

  it('shows field errors when submitted empty', async () => {
    renderForm()

    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    await waitFor(() => {
      expect(screen.getByText('Informe seu nome')).toBeDefined()
      expect(screen.getByText('Informe um e-mail válido')).toBeDefined()
      expect(
        screen.getByText('A senha deve ter pelo menos 8 caracteres'),
      ).toBeDefined()
      expect(screen.getByText('Confirme sua senha')).toBeDefined()
    })
  })

  it('rejects a mismatched password confirmation', async () => {
    renderForm()
    fillSignupForm({ confirmPassword: 'different123' })

    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    await waitFor(() => {
      expect(screen.getByText('As senhas não conferem')).toBeDefined()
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

describe('applySignupError', () => {
  it('maps an email conflict to the email field', () => {
    const setError = vi.fn()

    const message = applySignupError(
      {
        status: 409,
        code: 'CONFLICT',
        message: 'An account with this email already exists',
        isTransient: false,
        isAuthExpired: false,
      },
      setError,
    )

    expect(message).toBeNull()
    expect(setError).toHaveBeenCalledWith('email', {
      type: 'server',
      message: 'Este e-mail já está cadastrado.',
    })
  })

  it('returns a retryable message for transient failures', () => {
    const message = applySignupError(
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
      'Não foi possível criar sua conta. Verifique sua conexão e tente novamente.',
    )
  })
})

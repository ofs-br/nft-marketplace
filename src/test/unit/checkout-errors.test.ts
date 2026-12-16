import { describe, expect, it, vi } from 'vitest'
import type { UseFormSetError } from 'react-hook-form'
import type { ApiError } from '@/shared/contracts/common'
import type { CheckoutFormValues } from '@/features/checkout/lib/checkout-schema'
import {
  applyCheckoutProfileError,
  applyCheckoutWalletError,
  checkoutErrorMessage,
  isQuoteConflict,
  isTransientError,
} from '@/features/checkout/lib/checkout-errors'

function apiError(overrides: Partial<ApiError> = {}): ApiError {
  return {
    status: 409,
    code: 'CONFLICT',
    message: 'Conflict',
    isTransient: false,
    isAuthExpired: false,
    ...overrides,
  }
}

function setErrorSpy() {
  return vi.fn() as unknown as UseFormSetError<CheckoutFormValues>
}

describe('checkout error mapping', () => {
  it('identifies quote conflicts by status code', () => {
    expect(
      isQuoteConflict(
        apiError({ details: [{ code: 'QUOTE_STALE', message: 'Review the updated quote' }] }),
      ),
    ).toBe(true)
    expect(isQuoteConflict(apiError({ status: 422, message: 'Validation failed' }))).toBe(false)
  })

  it('identifies transient network failures', () => {
    expect(isTransientError(apiError({ status: 0, isTransient: true }))).toBe(true)
    expect(isTransientError(apiError({ status: 409 }))).toBe(false)
    expect(isTransientError(new Error('boom'))).toBe(false)
  })

  it('prefers the quote detail message', () => {
    expect(
      checkoutErrorMessage(
        apiError({ details: [{ code: 'QUOTE_EXPIRED', message: 'Quote has expired' }] }),
        'fallback',
      ),
    ).toBe('A cotação expirou. Revise os valores e confirme novamente.')
    expect(
      checkoutErrorMessage(
        apiError({ details: [{ code: 'QUOTE_STALE', message: 'Out of date' }] }),
        'fallback',
      ),
    ).toBe('Os valores do carrinho mudaram. Revise a cotação e confirme novamente.')
  })

  it('falls back to the request message', () => {
    expect(checkoutErrorMessage(apiError({ message: 'Falha inesperada' }), 'fallback')).toBe(
      'Falha inesperada',
    )
    expect(checkoutErrorMessage(new Error('boom'), 'fallback')).toBe('fallback')
  })

  it('maps profile conflicts to the matching form field', () => {
    const setError = setErrorSpy()
    const message = applyCheckoutProfileError(
      apiError({
        details: [{ field: 'username', code: 'USERNAME_TAKEN', message: 'Username taken' }],
      }),
      setError,
    )
    expect(message).toBeNull()
    expect(setError).toHaveBeenCalledWith('username', {
      type: 'server',
      message: 'Este nome de usuário já está em uso.',
    })
  })

  it('maps wallet validation details to wallet fields', () => {
    const setError = setErrorSpy()
    const message = applyCheckoutWalletError(
      apiError({
        code: 'VALIDATION_ERROR',
        status: 422,
        details: [{ field: 'address', message: 'Endereço inválido' }],
      }),
      setError,
    )
    expect(message).toBeNull()
    expect(setError).toHaveBeenCalledWith('address', {
      type: 'server',
      message: 'Endereço inválido',
    })
  })

  it('returns a generic message when the error cannot be mapped', () => {
    expect(
      applyCheckoutProfileError(apiError({ code: 'UNKNOWN', status: 500 }), setErrorSpy()),
    ).toBe('Não foi possível salvar os dados do colecionador. Tente novamente.')
    expect(
      applyCheckoutWalletError(apiError({ code: 'UNKNOWN', status: 500 }), setErrorSpy()),
    ).toBe('Não foi possível salvar a carteira. Tente novamente.')
  })
})

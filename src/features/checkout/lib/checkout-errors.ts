import type { UseFormSetError } from 'react-hook-form'
import type { ApiError } from '@/shared/contracts/common'
import type { CheckoutFormValues } from './checkout-schema'

function isApiError(error: unknown): error is ApiError {
  return typeof error === 'object' && error !== null && 'status' in error && 'code' in error
}

const quoteCodes = new Set(['QUOTE_STALE', 'QUOTE_EXPIRED', 'QUOTE_REQUIRED'])

export function isQuoteConflict(error: unknown) {
  if (!isApiError(error)) return false
  if (error.details?.some((detail) => detail.code && quoteCodes.has(detail.code))) return true
  return error.status === 409 && error.message.toLowerCase().includes('quote')
}

export function isTransientError(error: unknown) {
  return isApiError(error) && error.isTransient
}

export function checkoutErrorMessage(error: unknown, fallback: string) {
  if (!isApiError(error)) return fallback
  const quoteDetail = error.details?.find((detail) => detail.code && quoteCodes.has(detail.code))
  if (quoteDetail?.code === 'QUOTE_EXPIRED') return 'A cotação expirou. Revise os valores e confirme novamente.'
  if (quoteDetail?.code === 'QUOTE_STALE') return 'Os valores do carrinho mudaram. Revise a cotação e confirme novamente.'
  if (quoteDetail?.code === 'QUOTE_REQUIRED') return 'Não há cotação válida para este carrinho. Tente novamente.'
  const detail = error.details?.[0]
  if (detail?.message) return detail.message
  if (error.isTransient) return 'Falha de conexão. Verifique sua rede e tente novamente.'
  return error.message || fallback
}

const profileFields: Record<string, keyof CheckoutFormValues> = {
  name: 'displayName',
  email: 'email',
  username: 'username',
  ensName: 'ensName',
  bio: 'bio',
}

export function applyCheckoutProfileError(
  error: unknown,
  setError: UseFormSetError<CheckoutFormValues>,
): string | null {
  if (!isApiError(error)) return 'Não foi possível salvar o perfil. Tente novamente.'

  if (error.code === 'CONFLICT' && error.details?.length) {
    for (const detail of error.details) {
      const field = detail.field ? profileFields[detail.field] : undefined
      if (!field) continue
      setError(field, {
        type: 'server',
        message:
          detail.code === 'USERNAME_TAKEN'
            ? 'Este nome de usuário já está em uso.'
            : detail.code === 'EMAIL_TAKEN'
              ? 'Este e-mail já está cadastrado.'
              : detail.message,
      })
      return null
    }
  }

  if (error.code === 'VALIDATION_ERROR' && error.details?.length) {
    let mapped = false
    for (const detail of error.details) {
      const field = detail.field ? profileFields[detail.field] : undefined
      if (!field) continue
      setError(field, { type: 'server', message: detail.message })
      mapped = true
    }
    if (mapped) return null
  }

  return 'Não foi possível salvar os dados do colecionador. Tente novamente.'
}

const walletFields: Record<string, keyof CheckoutFormValues> = {
  label: 'displayName',
  address: 'address',
  network: 'network',
  walletType: 'walletType',
  profileName: 'profileName',
  referralCode: 'referralCode',
  secondaryAddress: 'secondaryAddress',
  email: 'email',
  ensName: 'ensName',
}

export function applyCheckoutWalletError(
  error: unknown,
  setError: UseFormSetError<CheckoutFormValues>,
): string | null {
  if (!isApiError(error)) return 'Não foi possível salvar a carteira. Tente novamente.'

  if (error.code === 'VALIDATION_ERROR' && error.details?.length) {
    let mapped = false
    for (const detail of error.details) {
      const field = detail.field ? walletFields[detail.field] : undefined
      if (!field) continue
      setError(field, { type: 'server', message: detail.message })
      mapped = true
    }
    if (mapped) return null
  }

  return 'Não foi possível salvar a carteira. Tente novamente.'
}

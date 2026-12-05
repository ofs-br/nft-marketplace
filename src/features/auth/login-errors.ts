import type { UseFormSetError } from 'react-hook-form'
import type { ApiError } from '@/shared/contracts/common'
import type { LoginFormValues } from './login-schema'

const knownFields = new Set<keyof LoginFormValues>(['email', 'password'])

export const INVALID_CREDENTIALS_MESSAGE = 'E-mail ou senha incorretos.'

function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    'code' in error
  )
}

function fieldMessage(field: keyof LoginFormValues, fallback?: string) {
  if (field === 'email') return 'Informe um e-mail válido.'
  if (field === 'password') return 'Informe sua senha.'
  return fallback ?? 'Valor inválido.'
}

export function applyLoginError(
  error: unknown,
  setError: UseFormSetError<LoginFormValues>,
) {
  if (!isApiError(error)) {
    return 'Não foi possível entrar. Tente novamente.'
  }

  if (error.status === 401 || error.code === 'UNAUTHORIZED') {
    return INVALID_CREDENTIALS_MESSAGE
  }

  if (error.code === 'VALIDATION_ERROR' && error.details?.length) {
    let mapped = false
    for (const detail of error.details) {
      const field = detail.field as keyof LoginFormValues | undefined
      if (!field || !knownFields.has(field)) continue

      setError(field, {
        type: 'server',
        message: fieldMessage(field, detail.message),
      })
      mapped = true
    }

    if (mapped) return null
  }

  if (error.isTransient) {
    return 'Não foi possível entrar. Verifique sua conexão e tente novamente.'
  }

  return 'Não foi possível entrar. Tente novamente.'
}

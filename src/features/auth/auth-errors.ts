import type { UseFormSetError } from 'react-hook-form'
import type { ApiError } from '@/shared/contracts/common'
import type { SignupFormValues } from './signup-schema'

const knownFields = new Set<keyof SignupFormValues>([
  'name',
  'email',
  'password',
  'confirmPassword',
])

function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    'code' in error
  )
}

function fieldMessage(field: keyof SignupFormValues, fallback?: string) {
  if (field === 'email') return 'Este e-mail já está cadastrado.'
  if (field === 'password') return 'A senha deve ter pelo menos 8 caracteres.'
  if (field === 'name') return 'Informe seu nome.'
  return fallback ?? 'Valor inválido.'
}

export function applySignupError(
  error: unknown,
  setError: UseFormSetError<SignupFormValues>,
) {
  if (!isApiError(error)) {
    return 'Não foi possível criar sua conta. Tente novamente.'
  }

  if (error.status === 409 || error.code === 'CONFLICT') {
    setError('email', {
      type: 'server',
      message: 'Este e-mail já está cadastrado.',
    })
    return null
  }

  if (error.code === 'VALIDATION_ERROR' && error.details?.length) {
    let mapped = false
    for (const detail of error.details) {
      const field = detail.field as keyof SignupFormValues | undefined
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
    return 'Não foi possível criar sua conta. Verifique sua conexão e tente novamente.'
  }

  return 'Não foi possível criar sua conta. Tente novamente.'
}

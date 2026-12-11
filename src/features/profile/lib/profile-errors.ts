import type { UseFormSetError } from 'react-hook-form'
import type { ApiError } from '@/shared/contracts/common'
import type { ProfileFormValues } from '../profile-schema'

function isApiError(error: unknown): error is ApiError {
  return typeof error === 'object' && error !== null && 'status' in error && 'code' in error
}

export function applyProfileError(
  error: unknown,
  setError: UseFormSetError<ProfileFormValues>,
) {
  if (!isApiError(error)) return 'Não foi possível salvar o perfil. Tente novamente.'

  if (error.status === 409 || error.code === 'CONFLICT') {
    const detail = error.details?.[0]
    const field = detail?.field === 'username' ? 'username' : 'email'
    setError(field, {
      type: 'server',
      message:
        field === 'username'
          ? 'Este nome de usuário já está em uso.'
          : 'Este e-mail já está cadastrado.',
    })
    return null
  }

  if (error.code === 'VALIDATION_ERROR' && error.details?.length) {
    let mapped = false
    for (const detail of error.details) {
      const field = detail.field as keyof ProfileFormValues | undefined
      if (!field) continue
      if (!['name', 'username', 'email', 'phone', 'ensName', 'walletNickname', 'avatarUrl'].includes(field)) continue
      setError(field, { type: 'server', message: detail.message })
      mapped = true
    }
    if (mapped) return null
  }

  if (error.isTransient) {
    return 'Não foi possível salvar o perfil. Verifique sua conexão e tente novamente.'
  }
  return 'Não foi possível salvar o perfil. Tente novamente.'
}

export function applyPasswordError(
  error: unknown,
  setError: UseFormSetError<ProfileFormValues>,
) {
  if (!isApiError(error)) return 'Não foi possível alterar a senha. Tente novamente.'

  if (error.code === 'VALIDATION_ERROR' && error.details?.length) {
    let mapped = false
    for (const detail of error.details) {
      const field = detail.field as keyof ProfileFormValues | undefined
      if (!field) continue
      if (field !== 'currentPassword' && field !== 'newPassword') continue
      setError(field, {
        type: 'server',
        message:
          detail.code === 'INVALID_PASSWORD'
            ? 'A senha atual está incorreta.'
            : detail.message,
      })
      mapped = true
    }
    if (mapped) return null
  }

  if (error.isTransient) {
    return 'Não foi possível alterar a senha. Verifique sua conexão e tente novamente.'
  }
  return 'Não foi possível alterar a senha. Tente novamente.'
}

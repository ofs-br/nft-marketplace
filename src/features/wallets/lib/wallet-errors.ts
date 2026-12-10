import type { UseFormSetError } from 'react-hook-form'
import type { ApiError } from '@/shared/contracts/common'
import type { WalletFormValues } from '../wallet-schema'

function isApiError(error: unknown): error is ApiError {
  return typeof error === 'object' && error !== null && 'status' in error && 'code' in error
}

const knownFields = new Set<keyof WalletFormValues>([
  'label',
  'nickname',
  'network',
  'profileName',
  'address',
  'secondaryAddress',
  'walletType',
  'referralCode',
  'email',
  'ensName',
])

export function applyWalletError(
  error: unknown,
  setError: UseFormSetError<WalletFormValues>,
) {
  if (!isApiError(error)) return 'Não foi possível salvar a carteira. Tente novamente.'

  if (error.code === 'VALIDATION_ERROR' && error.details?.length) {
    let mapped = false
    for (const detail of error.details) {
      const field = detail.field as keyof WalletFormValues | undefined
      if (!field || !knownFields.has(field)) continue
      setError(field, { type: 'server', message: detail.message })
      mapped = true
    }
    if (mapped) return null
  }

  if (error.status === 409 || error.code === 'CONFLICT') {
    setError('address', {
      type: 'server',
      message: 'Esta carteira já está cadastrada.',
    })
    return null
  }

  if (error.isTransient) {
    return 'Não foi possível salvar a carteira. Verifique sua conexão e tente novamente.'
  }
  return 'Não foi possível salvar a carteira. Tente novamente.'
}

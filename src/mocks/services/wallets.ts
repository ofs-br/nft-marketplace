import {
  isValidWalletAddress,
  walletAddressMessage,
  type CreateWalletRequest,
  type UpdateWalletRequest,
  type Wallet,
} from '@/shared/contracts/wallets'
import { commit, getDb, nextCounter } from '@/mocks/db/store'
import type { WalletRecord } from '@/mocks/db/types'
import { forbidden, notFound, validationError } from '@/mocks/lib/errors'
import { requireSession } from './auth'

function toWallet(record: WalletRecord): Wallet {
  return { ...record }
}

function optional(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function assertAddress(network: WalletRecord['network'], address: string) {
  if (!isValidWalletAddress(network, address)) {
    throw validationError('Invalid wallet address', [
      { field: 'address', code: 'INVALID_ADDRESS', message: walletAddressMessage(network) },
    ])
  }
}

export function listWallets(request: Request): Wallet[] {
  const { user } = requireSession(request)
  return Object.values(getDb().wallets)
    .filter((wallet) => wallet.userId === user.id)
    .sort((left, right) => Number(right.isPrimary) - Number(left.isPrimary) || left.label.localeCompare(right.label))
    .map(toWallet)
}

export function createWallet(request: Request, input: CreateWalletRequest): Wallet {
  const { user } = requireSession(request)
  const db = getDb()
  const existing = Object.values(db.wallets).filter((wallet) => wallet.userId === user.id)
  const isPrimary = input.isPrimary ?? existing.length === 0
  assertAddress(input.network, input.address)
  if (input.secondaryAddress && input.secondaryAddress.includes('0x')) {
    assertAddress(input.network, input.secondaryAddress)
  }
  if (isPrimary) {
    for (const wallet of existing) wallet.isPrimary = false
  }

  const wallet: WalletRecord = {
    id: `wal_${nextCounter('wallet')}`,
    userId: user.id,
    label: input.label.trim(),
    address: input.address.trim(),
    network: input.network,
    isPrimary,
  }
  const nickname = optional(input.nickname)
  if (nickname) wallet.nickname = nickname
  const profileName = optional(input.profileName)
  if (profileName) wallet.profileName = profileName
  const secondaryAddress = optional(input.secondaryAddress)
  if (secondaryAddress) wallet.secondaryAddress = secondaryAddress
  if (input.walletType) wallet.walletType = input.walletType
  const referralCode = optional(input.referralCode)
  if (referralCode) wallet.referralCode = referralCode
  const email = optional(input.email)
  if (email) wallet.email = email
  const ensName = optional(input.ensName)
  if (ensName) wallet.ensName = ensName
  db.wallets[wallet.id] = wallet
  commit()
  return toWallet(wallet)
}

export function updateWallet(request: Request, walletId: string, input: UpdateWalletRequest): Wallet {
  const { user } = requireSession(request)
  const db = getDb()
  const wallet = db.wallets[walletId]
  if (!wallet) throw notFound(`Wallet ${walletId} was not found`)
  if (wallet.userId !== user.id) throw forbidden()

  const nextNetwork = input.network ?? wallet.network
  const nextAddress = input.address ?? wallet.address
  assertAddress(nextNetwork, nextAddress)
  if (input.secondaryAddress && input.secondaryAddress.includes('0x')) {
    assertAddress(nextNetwork, input.secondaryAddress)
  }

  const otherPrimary = Object.values(db.wallets).some(
    (candidate) => candidate.userId === user.id && candidate.id !== wallet.id && candidate.isPrimary,
  )
  if (input.isPrimary === false && wallet.isPrimary && !otherPrimary) {
    throw validationError('At least one wallet must stay primary', [
      { field: 'isPrimary', code: 'PRIMARY_REQUIRED', message: 'Defina outra carteira como principal antes de desmarcar esta.' },
    ])
  }

  if (input.isPrimary) {
    for (const candidate of Object.values(db.wallets)) {
      if (candidate.userId === user.id) candidate.isPrimary = false
    }
  }

  if (input.label !== undefined) wallet.label = input.label.trim()
  if (input.address !== undefined) wallet.address = input.address.trim()
  if (input.network !== undefined) wallet.network = input.network
  if (input.isPrimary !== undefined) wallet.isPrimary = input.isPrimary

  if (input.nickname !== undefined) {
    const value = optional(input.nickname)
    if (value) wallet.nickname = value
    else delete wallet.nickname
  }
  if (input.profileName !== undefined) {
    const value = optional(input.profileName)
    if (value) wallet.profileName = value
    else delete wallet.profileName
  }
  if (input.secondaryAddress !== undefined) {
    const value = optional(input.secondaryAddress)
    if (value) wallet.secondaryAddress = value
    else delete wallet.secondaryAddress
  }
  if (input.referralCode !== undefined) {
    const value = optional(input.referralCode)
    if (value) wallet.referralCode = value
    else delete wallet.referralCode
  }
  if (input.email !== undefined) {
    const value = optional(input.email)
    if (value) wallet.email = value
    else delete wallet.email
  }
  if (input.ensName !== undefined) {
    const value = optional(input.ensName)
    if (value) wallet.ensName = value
    else delete wallet.ensName
  }
  if (input.walletType !== undefined) wallet.walletType = input.walletType

  commit()
  return toWallet(wallet)
}

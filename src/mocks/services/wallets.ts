import type { CreateWalletRequest, UpdateWalletRequest, Wallet } from '@/shared/contracts/wallets'
import { commit, getDb, nextCounter } from '@/mocks/db/store'
import type { WalletRecord } from '@/mocks/db/types'
import { forbidden, notFound } from '@/mocks/lib/errors'
import { requireSession } from './auth'

function toWallet(record: WalletRecord): Wallet {
  return { ...record }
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
  if (isPrimary) {
    for (const wallet of existing) wallet.isPrimary = false
  }

  const wallet: WalletRecord = {
    id: `wal_${nextCounter('wallet')}`,
    userId: user.id,
    label: input.label.trim(),
    address: input.address.trim(),
    network: input.network.trim(),
    isPrimary,
  }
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

  if (input.isPrimary) {
    for (const candidate of Object.values(db.wallets)) {
      if (candidate.userId === user.id) candidate.isPrimary = false
    }
  }

  if (input.label !== undefined) wallet.label = input.label.trim()
  if (input.address !== undefined) wallet.address = input.address.trim()
  if (input.network !== undefined) wallet.network = input.network.trim()
  if (input.isPrimary !== undefined) wallet.isPrimary = input.isPrimary

  commit()
  return toWallet(wallet)
}

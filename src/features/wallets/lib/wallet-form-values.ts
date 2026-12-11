import type { Wallet } from '@/shared/contracts/wallets'
import type { CreateWalletRequest } from '@/shared/contracts/wallets'
import { emptyWalletFormValues, type WalletFormValues } from '../wallet-schema'

export function walletToFormValues(
  wallet: Wallet,
  overrides: Partial<WalletFormValues> = {},
): WalletFormValues {
  return {
    ...emptyWalletFormValues(),
    label: wallet.label,
    nickname: wallet.nickname ?? '',
    network: wallet.network,
    profileName: wallet.profileName ?? '',
    address: wallet.address,
    secondaryAddress: wallet.secondaryAddress ?? '',
    walletType: wallet.walletType ?? '',
    referralCode: wallet.referralCode ?? '',
    email: wallet.email ?? '',
    ensName: (wallet.ensName ?? '').replace(/\.eth$/i, ''),
    ...overrides,
  }
}

export function toWalletPayload(values: WalletFormValues): CreateWalletRequest {
  const secondaryAddress = values.secondaryAddress?.trim()
  return {
    label: values.label.trim(),
    nickname: values.nickname.trim(),
    network: values.network as CreateWalletRequest['network'],
    profileName: values.profileName.trim(),
    address: values.address.trim(),
    ...(secondaryAddress ? { secondaryAddress } : {}),
    walletType: values.walletType as CreateWalletRequest['walletType'],
    referralCode: values.referralCode.trim(),
    email: values.email.trim(),
    ensName: values.ensName.trim(),
  }
}

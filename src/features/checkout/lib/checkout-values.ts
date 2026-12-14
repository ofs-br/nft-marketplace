import type { Profile, UpdateProfileRequest } from '@/shared/contracts/profile'
import type {
  UpdateWalletRequest,
  Wallet,
  WalletNetwork,
  WalletType,
} from '@/shared/contracts/wallets'
import type { CheckoutFormValues } from './checkout-schema'

export function stripEnsSuffix(value?: string) {
  return (value ?? '').replace(/\.eth$/i, '')
}

export function toCheckoutFormValues(profile?: Profile, wallet?: Wallet): CheckoutFormValues {
  return {
    displayName: profile?.name ?? '',
    email: profile?.email ?? wallet?.email ?? '',
    username: profile?.username ?? '',
    ensName: stripEnsSuffix(profile?.ensName ?? wallet?.ensName),
    network: wallet?.network ?? '',
    address: wallet?.address ?? '',
    walletType: wallet?.walletType ?? '',
    profileName: wallet?.profileName ?? profile?.name ?? '',
    referralCode: wallet?.referralCode ?? '',
    secondaryAddress: wallet?.secondaryAddress ?? '',
    bio: profile?.bio ?? '',
    useAnotherWallet: false,
    purchaseAddress: '',
    purchaseNetwork: wallet?.network ?? '',
  }
}

export function buildProfilePatch(
  values: CheckoutFormValues,
  profile?: Profile,
): UpdateProfileRequest | null {
  if (!profile) return null
  const patch: UpdateProfileRequest = {}

  if (values.displayName.trim() !== profile.name) patch.name = values.displayName.trim()
  if (values.email.trim() !== profile.email) patch.email = values.email.trim()
  if (values.username.trim() !== (profile.username ?? '')) patch.username = values.username.trim()
  if (values.ensName.trim() !== stripEnsSuffix(profile.ensName)) patch.ensName = values.ensName.trim()
  if ((values.bio ?? '').trim() !== (profile.bio ?? '')) patch.bio = (values.bio ?? '').trim()

  return Object.keys(patch).length > 0 ? patch : null
}

export function buildWalletPatch(
  values: CheckoutFormValues,
  wallet?: Wallet,
): UpdateWalletRequest | null {
  if (!wallet) return null
  const patch: UpdateWalletRequest = {}

  if (values.network !== wallet.network) patch.network = values.network as WalletNetwork
  if (values.address.trim() !== wallet.address) patch.address = values.address.trim()
  if (values.walletType && values.walletType !== wallet.walletType) {
    patch.walletType = values.walletType as WalletType
  }
  if (values.profileName.trim() !== (wallet.profileName ?? '')) {
    patch.profileName = values.profileName.trim()
  }
  if (values.referralCode.trim() !== (wallet.referralCode ?? '')) {
    patch.referralCode = values.referralCode.trim()
  }
  if (values.email.trim() !== (wallet.email ?? '')) patch.email = values.email.trim()
  if (values.ensName.trim() !== stripEnsSuffix(wallet.ensName)) patch.ensName = values.ensName.trim()
  if ((values.secondaryAddress ?? '').trim() !== (wallet.secondaryAddress ?? '')) {
    patch.secondaryAddress = (values.secondaryAddress ?? '').trim()
  }

  return Object.keys(patch).length > 0 ? patch : null
}

export function walletDisplayName(wallet: Wallet) {
  return wallet.nickname?.trim() || wallet.label
}

export function walletAccountLabel(wallet: Wallet) {
  if (wallet.ensName) return `${stripEnsSuffix(wallet.ensName)}.eth`
  return truncateAddress(wallet.address)
}

export function walletNetworkLabel(network: WalletNetwork) {
  return network === 'Ethereum' ? 'Rede principal Ethereum' : `Rede ${network}`
}

export function truncateAddress(address: string, head = 6, tail = 4) {
  if (address.length <= head + tail + 1) return address
  return `${address.slice(0, head)}…${address.slice(-tail)}`
}

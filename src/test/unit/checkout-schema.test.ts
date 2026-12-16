import { describe, expect, it } from 'vitest'
import { checkoutFormSchema, emptyCheckoutFormValues } from '@/features/checkout/lib/checkout-schema'

const evmAddress = `0x${'a'.repeat(40)}`
const solanaAddress = '4Nd1mYd9r9tNo6j2cV9M9x5zFV7fW1AvYR6U8kKpQ2b'

const validValues = {
  ...emptyCheckoutFormValues(),
  displayName: 'Ava Chen',
  email: 'ava@example.com',
  username: 'ava',
  ensName: 'ava',
  network: 'Ethereum',
  address: evmAddress,
  walletType: 'self-custody',
  profileName: 'Ava Chen',
  referralCode: 'AVA10',
}

describe('checkoutFormSchema', () => {
  it('accepts a complete collector profile with the primary wallet', () => {
    expect(checkoutFormSchema.safeParse(validValues).success).toBe(true)
  })

  it('validates the primary wallet against the selected network', () => {
    const result = checkoutFormSchema.safeParse({ ...validValues, network: 'Solana' })
    expect(result.success).toBe(false)
    expect(result.error?.issues.some((issue) => issue.path[0] === 'address')).toBe(true)
  })

  it('rejects invalid usernames and ENS names', () => {
    expect(checkoutFormSchema.safeParse({ ...validValues, username: 'a' }).success).toBe(false)
    expect(checkoutFormSchema.safeParse({ ...validValues, username: 'ava chen' }).success).toBe(false)
    expect(checkoutFormSchema.safeParse({ ...validValues, ensName: 'ava.eth' }).success).toBe(false)
  })

  it('does not require an ad-hoc address when "Usar outra carteira?" is off', () => {
    expect(checkoutFormSchema.safeParse({ ...validValues, purchaseAddress: 'invalid' }).success).toBe(
      true,
    )
  })

  it('requires a network and a valid address when "Usar outra carteira?" is on', () => {
    const missingNetwork = checkoutFormSchema.safeParse({
      ...validValues,
      useAnotherWallet: true,
      purchaseAddress: evmAddress,
      purchaseNetwork: '',
    })
    expect(missingNetwork.success).toBe(false)
    expect(missingNetwork.error?.issues.some((issue) => issue.path[0] === 'purchaseNetwork')).toBe(
      true,
    )

    const invalidAddress = checkoutFormSchema.safeParse({
      ...validValues,
      useAnotherWallet: true,
      purchaseAddress: '0x123',
      purchaseNetwork: 'Ethereum',
    })
    expect(invalidAddress.success).toBe(false)
    expect(invalidAddress.error?.issues.some((issue) => issue.path[0] === 'purchaseAddress')).toBe(
      true,
    )
  })

  it('accepts a Solana ad-hoc wallet when the purchase network is Solana', () => {
    const result = checkoutFormSchema.safeParse({
      ...validValues,
      useAnotherWallet: true,
      purchaseAddress: solanaAddress,
      purchaseNetwork: 'Solana',
    })
    expect(result.success).toBe(true)
  })

  it('limits the collector note to 280 characters', () => {
    expect(checkoutFormSchema.safeParse({ ...validValues, bio: 'a'.repeat(280) }).success).toBe(true)
    expect(checkoutFormSchema.safeParse({ ...validValues, bio: 'a'.repeat(281) }).success).toBe(false)
  })
})

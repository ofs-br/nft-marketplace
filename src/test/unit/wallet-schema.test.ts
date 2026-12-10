import { describe, expect, it } from 'vitest'
import { isValidWalletAddress } from '@/shared/contracts/wallets'
import { walletFormSchema } from '@/features/wallets/wallet-schema'

const evmAddress = `0x${'a'.repeat(40)}`
const solanaAddress = '4Nd1mYd9r9tNo6j2cV9M9x5zFV7fW1AvYR6U8kKpQ2b'

const validValues = {
  label: 'Carteira principal',
  nickname: 'Principal',
  network: 'Ethereum',
  profileName: 'Ava Chen',
  address: evmAddress,
  secondaryAddress: '',
  walletType: 'self-custody',
  referralCode: 'AVA10',
  email: 'ava@example.com',
  ensName: 'ava',
}

describe('walletFormSchema', () => {
  it('accepts a valid EVM wallet', () => {
    expect(walletFormSchema.safeParse(validValues).success).toBe(true)
  })

  it('accepts a valid Solana wallet', () => {
    const result = walletFormSchema.safeParse({
      ...validValues,
      network: 'Solana',
      address: solanaAddress,
    })
    expect(result.success).toBe(true)
  })

  it('rejects an EVM address under Solana', () => {
    const result = walletFormSchema.safeParse({
      ...validValues,
      network: 'Solana',
      address: evmAddress,
    })
    expect(result.success).toBe(false)
    expect(
      result.error?.issues.some(
        (issue) =>
          issue.path[0] === 'address' &&
          issue.message ===
            'Informe um endereço Solana válido (base58, 32 a 44 caracteres).',
      ),
    ).toBe(true)
  })

  it('rejects a short EVM address', () => {
    const result = walletFormSchema.safeParse({
      ...validValues,
      address: '0x123',
    })
    expect(result.success).toBe(false)
  })

  it('rejects a network outside the supported list', () => {
    const result = walletFormSchema.safeParse({
      ...validValues,
      network: 'Arbitrum',
    })
    expect(result.success).toBe(false)
  })

  it('rejects an invalid wallet type', () => {
    const result = walletFormSchema.safeParse({
      ...validValues,
      walletType: 'paper',
    })
    expect(result.success).toBe(false)
  })

  it('rejects an invalid email', () => {
    const result = walletFormSchema.safeParse({
      ...validValues,
      email: 'not-an-email',
    })
    expect(result.success).toBe(false)
  })
})

describe('isValidWalletAddress', () => {
  it('accepts checksummed and lowercase EVM addresses', () => {
    expect(isValidWalletAddress('Ethereum', evmAddress)).toBe(true)
    expect(
      isValidWalletAddress(
        'Polygon',
        '0xA11CE00000000000000000000000000000000001',
      ),
    ).toBe(true)
  })

  it('rejects an EVM address without the 0x prefix', () => {
    expect(isValidWalletAddress('Ethereum', 'a'.repeat(40))).toBe(false)
  })

  it('accepts base58 Solana addresses and rejects base64-only characters', () => {
    expect(isValidWalletAddress('Solana', solanaAddress)).toBe(true)
    expect(
      isValidWalletAddress(
        'Solana',
        '0OIl0000000000000000000000000000000000000000000000',
      ),
    ).toBe(false)
  })

  it('trims surrounding whitespace', () => {
    expect(isValidWalletAddress('Ethereum', ` ${evmAddress} `)).toBe(true)
  })
})

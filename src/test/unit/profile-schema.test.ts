import { describe, expect, it } from 'vitest'
import { profileFormSchema } from '@/features/profile/profile-schema'

const validValues = {
  name: 'Ava Chen',
  username: 'ava.chen',
  email: 'ava@example.com',
  phone: '+55 (11) 98421-3090',
  ensName: 'ava',
  walletNickname: 'Principal',
  avatarUrl: '/avatar.svg',
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

describe('profileFormSchema', () => {
  it('accepts a valid profile without password fields', () => {
    expect(profileFormSchema.safeParse(validValues).success).toBe(true)
  })

  it('rejects an empty display name', () => {
    const result = profileFormSchema.safeParse({ ...validValues, name: '  ' })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe('Informe o nome de exibição')
  })

  it('rejects a username with unsupported characters', () => {
    const result = profileFormSchema.safeParse({
      ...validValues,
      username: 'ava chen',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe(
      'Use apenas letras, números, ponto, hífen ou sublinhado',
    )
  })

  it('rejects an ENS name containing a dot', () => {
    const result = profileFormSchema.safeParse({
      ...validValues,
      ensName: 'ava.eth',
    })
    expect(result.success).toBe(false)
  })

  it('rejects an invalid avatar URL', () => {
    const result = profileFormSchema.safeParse({
      ...validValues,
      avatarUrl: 'not-a-url',
    })
    expect(result.success).toBe(false)
  })

  it('requires the current password when a new password is filled', () => {
    const result = profileFormSchema.safeParse({
      ...validValues,
      newPassword: 'newpassword123',
      confirmPassword: 'newpassword123',
    })
    expect(result.success).toBe(false)
    expect(
      result.error?.issues.some((issue) => issue.path[0] === 'currentPassword'),
    ).toBe(true)
  })

  it('rejects a short new password', () => {
    const result = profileFormSchema.safeParse({
      ...validValues,
      currentPassword: 'password123',
      newPassword: 'short',
      confirmPassword: 'short',
    })
    expect(result.success).toBe(false)
    expect(
      result.error?.issues.some(
        (issue) =>
          issue.path[0] === 'newPassword' &&
          issue.message === 'A nova senha deve ter pelo menos 8 caracteres',
      ),
    ).toBe(true)
  })

  it('rejects mismatched password confirmation', () => {
    const result = profileFormSchema.safeParse({
      ...validValues,
      currentPassword: 'password123',
      newPassword: 'newpassword123',
      confirmPassword: 'otherpassword123',
    })
    expect(result.success).toBe(false)
    expect(
      result.error?.issues.some(
        (issue) =>
          issue.path[0] === 'confirmPassword' &&
          issue.message === 'As senhas não conferem',
      ),
    ).toBe(true)
  })

  it('accepts a complete password change', () => {
    expect(
      profileFormSchema.safeParse({
        ...validValues,
        currentPassword: 'password123',
        newPassword: 'newpassword123',
        confirmPassword: 'newpassword123',
      }).success,
    ).toBe(true)
  })
})

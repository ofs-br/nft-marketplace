import { describe, expect, it } from 'vitest'
import { signupFormSchema } from '@/features/auth/signup-schema'

const validValues = {
  name: 'Ava Chen',
  email: 'ava@example.com',
  password: 'password123',
  confirmPassword: 'password123',
}

describe('signupFormSchema', () => {
  it('accepts a valid signup payload', () => {
    expect(signupFormSchema.safeParse(validValues).success).toBe(true)
  })

  it('rejects an empty name', () => {
    const result = signupFormSchema.safeParse({ ...validValues, name: '  ' })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe('Informe seu nome')
  })

  it('rejects an invalid email', () => {
    const result = signupFormSchema.safeParse({
      ...validValues,
      email: 'not-an-email',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe('Informe um e-mail válido')
  })

  it('rejects a short password', () => {
    const result = signupFormSchema.safeParse({
      ...validValues,
      password: 'short',
      confirmPassword: 'short',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe(
      'A senha deve ter pelo menos 8 caracteres',
    )
  })

  it('rejects mismatched password confirmation', () => {
    const result = signupFormSchema.safeParse({
      ...validValues,
      confirmPassword: 'different123',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe('As senhas não conferem')
  })
})

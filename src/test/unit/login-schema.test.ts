import { describe, expect, it } from 'vitest'
import { loginFormSchema } from '@/features/auth/login-schema'

const validValues = {
  email: 'ava@example.com',
  password: 'password123',
}

describe('loginFormSchema', () => {
  it('accepts a valid login payload', () => {
    expect(loginFormSchema.safeParse(validValues).success).toBe(true)
  })

  it('rejects an invalid email', () => {
    const result = loginFormSchema.safeParse({
      ...validValues,
      email: 'not-an-email',
    })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe('Informe um e-mail válido')
  })

  it('rejects an empty password', () => {
    const result = loginFormSchema.safeParse({ ...validValues, password: '' })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe('Informe sua senha')
  })
})

/**
 * Mock-only password hashing. This is deliberately simple and NOT secure; the
 * mock DB never stores plaintext passwords, but real credential handling is out
 * of scope for this challenge.
 */
export function hashPassword(password: string): string {
  let hash = 5381
  for (let index = 0; index < password.length; index += 1) {
    hash = ((hash << 5) + hash + password.charCodeAt(index)) | 0
  }
  return `mock-hash:${(hash >>> 0).toString(16)}`
}

export function verifyPassword(password: string, passwordHash: string): boolean {
  return hashPassword(password) === passwordHash
}

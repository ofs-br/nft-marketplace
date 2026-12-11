import type { AuthResponse, LoginRequest, SessionResponse, SignupRequest, User } from '@/shared/contracts/auth'
import { addIso, commit, getActiveScenario, getDb, nextCounter, nowIso } from '@/mocks/db/store'
import type { SessionRecord, UserRecord } from '@/mocks/db/types'
import { hashPassword, verifyPassword } from '@/mocks/lib/password'
import { conflict, unauthorized, validationError } from '@/mocks/lib/errors'
import { getBearerToken } from '@/mocks/lib/request'
import { getScenarioConfig } from '@/mocks/scenarios'
import { clearAllSocketClientAuth } from '@/mocks/socket/registry'

export interface AuthContext {
  user: UserRecord
  session: SessionRecord
}

export function toPublicUser(user: UserRecord): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
    createdAt: user.createdAt,
  }
}

export function createSession(userId: string): SessionRecord {
  const config = getScenarioConfig(getActiveScenario())
  const createdAt = nowIso()
  const session: SessionRecord = {
    token: `sess_${nextCounter('session')}_${userId}`,
    userId,
    createdAt,
    expiresAt: addIso(config.sessionTtlMs),
  }
  getDb().sessions[session.token] = session
  return session
}

export function resolveSession(request: Request): AuthContext | null {
  const token = getBearerToken(request)
  if (!token) return null
  const db = getDb()
  const session = db.sessions[token]
  if (!session) return null

  if (Date.parse(session.expiresAt) <= Date.now()) {
    delete db.sessions[token]
    commit()
    return null
  }

  const user = db.users[session.userId]
  if (!user) return null
  return { user, session }
}

export function requireSession(request: Request): AuthContext {
  const context = resolveSession(request)
  if (!context) throw unauthorized('Session is missing or expired')
  return context
}

function findByEmail(email: string): UserRecord | undefined {
  const normalized = email.trim().toLowerCase()
  return Object.values(getDb().users).find((user) => user.email.toLowerCase() === normalized)
}

export function signup(input: SignupRequest): AuthResponse {
  const db = getDb()
  if (findByEmail(input.email)) {
    throw conflict('An account with this email already exists', [
      { field: 'email', code: 'EMAIL_TAKEN', message: 'Email is already registered' },
    ])
  }

  const createdAt = nowIso()
  const user: UserRecord = {
    id: `usr_${nextCounter('user')}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    passwordHash: hashPassword(input.password),
    createdAt,
  }

  const username = input.email
    .split('@')[0]
    ?.replace(/[^a-z0-9._-]/gi, '')
    .toLowerCase() || 'colecionador'
  db.users[user.id] = user
  db.profiles[user.id] = {
    userId: user.id,
    name: user.name,
    username,
    email: user.email,
    ensName: username,
    walletNickname: 'Principal',
    updatedAt: createdAt,
  }

  const session = createSession(user.id)
  commit()
  return { user: toPublicUser(user), session }
}

export function login(input: LoginRequest): AuthResponse {
  const user = findByEmail(input.email)
  if (!user || !verifyPassword(input.password, user.passwordHash)) {
    throw unauthorized('Invalid email or password')
  }

  const session = createSession(user.id)
  commit()
  return { user: toPublicUser(user), session }
}

export function logout(request: Request): { ok: true } {
  const context = requireSession(request)
  delete getDb().sessions[context.session.token]
  commit()
  return { ok: true }
}

export function getSessionResponse(request: Request): SessionResponse {
  const { user, session } = requireSession(request)
  return { user: toPublicUser(user), expiresAt: session.expiresAt }
}

export function expireAllSessions() {
  getDb().sessions = {}
  clearAllSocketClientAuth()
  commit()
}

export function updatePassword(userId: string, currentPassword: string, newPassword: string) {
  const db = getDb()
  const user = db.users[userId]
  if (!user) throw unauthorized()
  if (!verifyPassword(currentPassword, user.passwordHash)) {
    throw validationError('Current password is incorrect', [
      { field: 'currentPassword', code: 'INVALID_PASSWORD', message: 'Current password is incorrect' },
    ])
  }
  user.passwordHash = hashPassword(newPassword)
  commit()
}

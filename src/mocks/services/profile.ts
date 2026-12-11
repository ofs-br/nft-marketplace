import type { ChangePasswordRequest, Profile, UpdateProfileRequest } from '@/shared/contracts/profile'
import { commit, getDb, nowIso } from '@/mocks/db/store'
import type { ProfileRecord, UserRecord } from '@/mocks/db/types'
import { conflict, notFound } from '@/mocks/lib/errors'
import { requireSession, updatePassword } from './auth'

function defaultUsername(email: string) {
  return email.split('@')[0]?.replace(/[^a-z0-9._-]/gi, '').toLowerCase() || 'colecionador'
}

function toProfile(record: ProfileRecord): Profile {
  return {
    userId: record.userId,
    name: record.name,
    email: record.email,
    ...(record.username ? { username: record.username } : {}),
    ...(record.phone ? { phone: record.phone } : {}),
    ...(record.ensName ? { ensName: record.ensName } : {}),
    ...(record.walletNickname ? { walletNickname: record.walletNickname } : {}),
    ...(record.avatarUrl ? { avatarUrl: record.avatarUrl } : {}),
    ...(record.bio ? { bio: record.bio } : {}),
    ...(record.updatedAt ? { updatedAt: record.updatedAt } : {}),
  }
}

function ensureProfile(user: UserRecord): ProfileRecord {
  const db = getDb()
  let profile = db.profiles[user.id]
  if (!profile) {
    const username = defaultUsername(user.email)
    profile = {
      userId: user.id,
      name: user.name,
      username,
      email: user.email,
      ensName: username,
      walletNickname: 'Principal',
      updatedAt: user.createdAt,
    }
    db.profiles[user.id] = profile
  }
  return profile
}

export function getProfile(request: Request): Profile {
  const { user } = requireSession(request)
  const profile = ensureProfile(user)
  commit()
  return toProfile(profile)
}

export function saveProfile(request: Request, input: UpdateProfileRequest): Profile {
  const { user } = requireSession(request)
  const db = getDb()
  const profile = ensureProfile(user)

  if (input.email) {
    const normalized = input.email.trim().toLowerCase()
    const taken = Object.values(db.users).some(
      (candidate) => candidate.id !== user.id && candidate.email.toLowerCase() === normalized,
    )
    if (taken) {
      throw conflict('This email is already in use', [
        { field: 'email', code: 'EMAIL_TAKEN', message: 'Email is already registered to another account' },
      ])
    }
    user.email = normalized
    profile.email = normalized
  }

  if (input.username !== undefined) {
    const normalized = input.username.trim().toLowerCase()
    const taken = Object.values(db.profiles).some(
      (candidate) => candidate.userId !== user.id && candidate.username?.toLowerCase() === normalized,
    )
    if (taken) {
      throw conflict('This username is already in use', [
        { field: 'username', code: 'USERNAME_TAKEN', message: 'Username is already taken' },
      ])
    }
    profile.username = normalized
  }

  if (input.name !== undefined) {
    user.name = input.name.trim()
    profile.name = user.name
  }
  if (input.phone !== undefined) profile.phone = input.phone.trim()
  if (input.ensName !== undefined) profile.ensName = input.ensName.trim()
  if (input.walletNickname !== undefined) profile.walletNickname = input.walletNickname.trim()
  if (input.avatarUrl !== undefined) {
    profile.avatarUrl = input.avatarUrl
    user.avatarUrl = input.avatarUrl
  }
  if (input.bio !== undefined) profile.bio = input.bio

  profile.updatedAt = nowIso()
  commit()
  return toProfile(profile)
}

export function changePassword(request: Request, input: ChangePasswordRequest): Profile {
  const { user } = requireSession(request)
  updatePassword(user.id, input.currentPassword, input.newPassword)
  const db = getDb()
  const profile = db.profiles[user.id]
  if (!profile) throw notFound('Profile was not found')
  return toProfile(profile)
}

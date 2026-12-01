import type { ChangePasswordRequest, Profile, UpdateProfileRequest } from '@/shared/contracts/profile'
import { commit, getDb, nowIso } from '@/mocks/db/store'
import type { ProfileRecord, UserRecord } from '@/mocks/db/types'
import { conflict, notFound } from '@/mocks/lib/errors'
import { requireSession, updatePassword } from './auth'

function toProfile(record: ProfileRecord): Profile {
  return {
    userId: record.userId,
    name: record.name,
    email: record.email,
    ...(record.avatarUrl ? { avatarUrl: record.avatarUrl } : {}),
    ...(record.bio ? { bio: record.bio } : {}),
    ...(record.updatedAt ? { updatedAt: record.updatedAt } : {}),
  }
}

function ensureProfile(user: UserRecord): ProfileRecord {
  const db = getDb()
  let profile = db.profiles[user.id]
  if (!profile) {
    profile = { userId: user.id, name: user.name, email: user.email, updatedAt: user.createdAt }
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

  if (input.name !== undefined) {
    user.name = input.name.trim()
    profile.name = user.name
  }
  if (input.avatarUrl !== undefined) profile.avatarUrl = input.avatarUrl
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

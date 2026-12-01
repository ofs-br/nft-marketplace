import { changePasswordRequestSchema, profileSchema, updateProfileRequestSchema, type ChangePasswordRequest, type UpdateProfileRequest } from '@/shared/contracts/profile'
import { http, parseResponse } from './http'

export async function getProfile(signal?: AbortSignal) {
  const response = await http.get('/profile', { signal })
  return parseResponse(profileSchema, response.data)
}

export async function updateProfile(input: UpdateProfileRequest) {
  const response = await http.patch('/profile', updateProfileRequestSchema.parse(input))
  return parseResponse(profileSchema, response.data)
}

export async function changePassword(input: ChangePasswordRequest) {
  const response = await http.patch('/profile/password', changePasswordRequestSchema.parse(input))
  return parseResponse(profileSchema, response.data)
}

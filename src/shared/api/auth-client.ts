import { authResponseSchema, loginRequestSchema, logoutResponseSchema, sessionResponseSchema, signupRequestSchema, type LoginRequest, type SignupRequest } from '@/shared/contracts/auth'
import { http, parseResponse } from './http'

export async function signup(input: SignupRequest) {
  const response = await http.post('/auth/signup', signupRequestSchema.parse(input))
  return parseResponse(authResponseSchema, response.data)
}

export async function login(input: LoginRequest) {
  const response = await http.post('/auth/login', loginRequestSchema.parse(input))
  return parseResponse(authResponseSchema, response.data)
}

export async function getSession(signal?: AbortSignal) {
  const response = await http.get('/auth/session', { signal })
  return parseResponse(sessionResponseSchema, response.data)
}

export async function logout() {
  const response = await http.post('/auth/logout')
  return parseResponse(logoutResponseSchema, response.data)
}

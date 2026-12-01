import type { ZodType } from 'zod'
import { validationError } from './errors'

export function getBearerToken(request: Request): string | undefined {
  const header = request.headers.get('authorization')
  if (!header) return undefined
  const match = /^Bearer\s+(.+)$/i.exec(header.trim())
  return match?.[1]
}

export function getGuestId(request: Request): string | undefined {
  return request.headers.get('x-guest-id') ?? undefined
}

export async function parseJsonBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    throw validationError('Request body must be valid JSON')
  }

  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    throw validationError(
      'Request validation failed',
      parsed.error.issues.map((issue) => ({
        field: issue.path.join('.') || undefined,
        code: issue.code,
        message: issue.message,
      })),
    )
  }

  return parsed.data
}

/** Reads repeated/bracketed/comma-separated array query params (Axios-compatible). */
export function listParam(url: URL, name: string): string[] | undefined {
  const values = [
    ...url.searchParams.getAll(name),
    ...url.searchParams.getAll(`${name}[]`),
  ].flatMap((value) => value.split(','))

  const normalized = [...new Set(values.map((value) => value.trim()).filter(Boolean))]
  return normalized.length ? normalized : undefined
}

export function intParam(url: URL, name: string, fallback: number): number {
  const raw = url.searchParams.get(name)
  if (!raw) return fallback
  const value = Number.parseInt(raw, 10)
  return Number.isFinite(value) && value >= 1 ? value : fallback
}

export function ethParam(url: URL, name: string): string | undefined {
  const raw = url.searchParams.get(name)
  return raw && raw.trim() ? raw.trim() : undefined
}

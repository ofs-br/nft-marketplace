import { z } from 'zod'

// Domain invariant: ETH is a decimal string; never use JS number for money math.
export const ethStringSchema = z.string().regex(/^(0|[1-9]\d*)(\.\d+)?$/, 'Invalid ETH decimal string')
export type EthString = z.infer<typeof ethStringSchema>

export const quantitySchema = z.number().int().min(1)
export type Quantity = z.infer<typeof quantitySchema>

export const isoDateSchema = z.iso.datetime({ offset: true }).or(z.iso.datetime({ local: true }))
export type IsoDateString = z.infer<typeof isoDateSchema>

export const idSchema = z.string().min(1)
export type EntityId = z.infer<typeof idSchema>

export const apiErrorCodeSchema = z.enum([
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'TRANSIENT_ERROR',
  'RATE_LIMITED',
])

export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>

export const apiErrorDetailSchema = z.object({
  field: z.string().optional(),
  code: z.string().optional(),
  message: z.string(),
})

export const apiErrorResponseSchema = z.object({
  error: z.object({
    code: apiErrorCodeSchema,
    message: z.string(),
    details: z.array(apiErrorDetailSchema).optional(),
  }),
})

export type ApiErrorDetail = z.infer<typeof apiErrorDetailSchema>
export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>

export interface ApiError {
  status: number
  code: ApiErrorCode | 'UNKNOWN'
  message: string
  details?: ApiErrorDetail[]
  isTransient: boolean
  isAuthExpired: boolean
}

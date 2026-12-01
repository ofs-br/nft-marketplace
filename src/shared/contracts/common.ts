import { z } from 'zod'

export const ethStringSchema = z.string().regex(/^(0|[1-9]\d*)(\.\d+)?$/, 'Invalid ETH decimal string')
export const quantitySchema = z.number().int().min(1)

export const apiErrorResponseSchema = z.object({
  error: z.object({
    code: z.enum(['VALIDATION_ERROR', 'UNAUTHORIZED', 'FORBIDDEN', 'NOT_FOUND', 'CONFLICT', 'TRANSIENT_ERROR', 'RATE_LIMITED']),
    message: z.string(),
    details: z
      .array(
        z.object({
          field: z.string().optional(),
          code: z.string().optional(),
          message: z.string(),
        }),
      )
      .optional(),
  }),
})

export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>

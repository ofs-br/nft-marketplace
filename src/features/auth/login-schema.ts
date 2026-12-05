import { z } from 'zod'
import { loginRequestSchema } from '@/shared/contracts/auth'

export const loginFormSchema = loginRequestSchema.extend({
  email: z.email('Informe um e-mail válido'),
  password: z.string().min(1, 'Informe sua senha'),
})

export type LoginFormValues = z.infer<typeof loginFormSchema>

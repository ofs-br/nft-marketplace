import { z } from 'zod'

const avatarUrlSchema = z.url().or(z.string().startsWith('/'))

export const profileFormSchema = z
  .object({
    name: z.string().trim().min(1, 'Informe o nome de exibição'),
    username: z
      .string()
      .trim()
      .min(3, 'O nome de usuário deve ter pelo menos 3 caracteres')
      .regex(/^[a-zA-Z0-9._-]+$/, 'Use apenas letras, números, ponto, hífen ou sublinhado'),
    email: z.email('Informe um e-mail válido'),
    phone: z.string().trim().max(32, 'Telefone muito longo').optional(),
    ensName: z
      .string()
      .trim()
      .min(1, 'Informe o nome ENS')
      .regex(/^[a-zA-Z0-9-]+$/, 'Use apenas letras, números e hífen no nome ENS'),
    walletNickname: z.string().trim().min(1, 'Informe o apelido da carteira'),
    avatarUrl: avatarUrlSchema.optional().or(z.literal('')),
    currentPassword: z.string(),
    newPassword: z.string(),
    confirmPassword: z.string(),
  })
  .superRefine((values, context) => {
    const hasPasswordInput = Boolean(values.currentPassword || values.newPassword || values.confirmPassword)
    if (!hasPasswordInput) return

    if (!values.currentPassword) {
      context.addIssue({
        code: 'custom',
        path: ['currentPassword'],
        message: 'Informe a senha atual',
      })
    }
    if (values.newPassword.length < 8) {
      context.addIssue({
        code: 'custom',
        path: ['newPassword'],
        message: 'A nova senha deve ter pelo menos 8 caracteres',
      })
    }
    if (values.newPassword !== values.confirmPassword) {
      context.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'As senhas não conferem',
      })
    }
  })

export type ProfileFormValues = z.infer<typeof profileFormSchema>

export function emptyProfileFormValues(): ProfileFormValues {
  return {
    name: '',
    username: '',
    email: '',
    phone: '',
    ensName: '',
    walletNickname: '',
    avatarUrl: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  }
}

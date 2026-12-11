import { z } from 'zod'
import {
  isValidWalletAddress,
  walletAddressMessage,
  walletNetworkSchema,
  walletTypeSchema,
  type WalletType,
} from '@/shared/contracts/wallets'

export const walletTypeLabels: Record<WalletType, string> = {
  'self-custody': 'Autocustódia',
  custodial: 'Custodial',
  hardware: 'Hardware',
}

export const walletFormSchema = z
  .object({
    label: z.string().trim().min(1, 'Informe o nome de exibição'),
    nickname: z.string().trim().min(1, 'Informe o apelido da carteira'),
    network: z
      .string()
      .min(1, 'Selecione uma rede')
      .refine((value) => walletNetworkSchema.safeParse(value).success, 'Selecione uma rede'),
    profileName: z.string().trim().min(1, 'Informe o nome do perfil'),
    address: z.string().trim().min(1, 'Informe o endereço da carteira'),
    secondaryAddress: z.string().trim().optional(),
    walletType: z
      .string()
      .min(1, 'Selecione um tipo de carteira')
      .refine((value) => walletTypeSchema.safeParse(value).success, 'Selecione um tipo de carteira'),
    referralCode: z.string().trim().min(1, 'Informe o código de indicação'),
    email: z.email('Informe um e-mail válido'),
    ensName: z
      .string()
      .trim()
      .min(1, 'Informe o nome ENS')
      .regex(/^[a-zA-Z0-9-]+$/, 'Use apenas letras, números e hífen no nome ENS'),
  })
  .superRefine((values, context) => {
    if (!walletNetworkSchema.safeParse(values.network).success) return
    if (!isValidWalletAddress(values.network as z.infer<typeof walletNetworkSchema>, values.address)) {
      context.addIssue({
        code: 'custom',
        path: ['address'],
        message: walletAddressMessage(values.network as z.infer<typeof walletNetworkSchema>),
      })
    }
  })

export type WalletFormValues = z.infer<typeof walletFormSchema>

export function emptyWalletFormValues(): WalletFormValues {
  return {
    label: '',
    nickname: '',
    network: '',
    profileName: '',
    address: '',
    secondaryAddress: '',
    walletType: '',
    referralCode: '',
    email: '',
    ensName: '',
  }
}

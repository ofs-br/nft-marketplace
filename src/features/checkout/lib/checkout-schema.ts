import { z } from 'zod'
import {
  isValidWalletAddress,
  walletAddressMessage,
  walletNetworkSchema,
  walletTypeSchema,
} from '@/shared/contracts/wallets'

export const checkoutFormSchema = z
  .object({
    displayName: z.string().trim().min(1, 'Informe o nome de exibição'),
    email: z.email('Informe um e-mail válido'),
    username: z
      .string()
      .trim()
      .min(3, 'O nome de usuário deve ter pelo menos 3 caracteres')
      .regex(/^[a-zA-Z0-9._-]+$/, 'Use apenas letras, números, ponto, hífen ou sublinhado'),
    ensName: z
      .string()
      .trim()
      .min(1, 'Informe o nome ENS')
      .regex(/^[a-zA-Z0-9-]+$/, 'Use apenas letras, números e hífen no nome ENS'),
    network: z
      .string()
      .min(1, 'Selecione uma rede')
      .refine((value) => walletNetworkSchema.safeParse(value).success, 'Selecione uma rede'),
    address: z.string().trim().min(1, 'Informe o endereço da carteira'),
    walletType: z
      .string()
      .min(1, 'Selecione um tipo de carteira')
      .refine((value) => walletTypeSchema.safeParse(value).success, 'Selecione um tipo de carteira'),
    profileName: z.string().trim().min(1, 'Informe o nome do perfil'),
    referralCode: z.string().trim().min(1, 'Informe o código de indicação'),
    secondaryAddress: z.string().trim().optional(),
    bio: z
      .string()
      .trim()
      .max(280, 'A observação deve ter no máximo 280 caracteres')
      .optional(),
    /** When true, the purchase uses the ad-hoc address instead of a saved wallet. */
    useAnotherWallet: z.boolean(),
    purchaseAddress: z.string().trim().optional(),
    purchaseNetwork: z.string().optional(),
  })
  .superRefine((values, context) => {
    const network = walletNetworkSchema.safeParse(values.network)
    if (network.success && !isValidWalletAddress(network.data, values.address)) {
      context.addIssue({
        code: 'custom',
        path: ['address'],
        message: walletAddressMessage(network.data),
      })
    }

    if (!values.useAnotherWallet) return

    const purchaseNetwork = walletNetworkSchema.safeParse(values.purchaseNetwork)
    if (!purchaseNetwork.success) {
      context.addIssue({
        code: 'custom',
        path: ['purchaseNetwork'],
        message: 'Selecione a rede da carteira para esta compra',
      })
      return
    }

    if (!isValidWalletAddress(purchaseNetwork.data, values.purchaseAddress ?? '')) {
      context.addIssue({
        code: 'custom',
        path: ['purchaseAddress'],
        message: walletAddressMessage(purchaseNetwork.data),
      })
    }
  })

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>

export function emptyCheckoutFormValues(): CheckoutFormValues {
  return {
    displayName: '',
    email: '',
    username: '',
    ensName: '',
    network: '',
    address: '',
    walletType: '',
    profileName: '',
    referralCode: '',
    secondaryAddress: '',
    bio: '',
    useAnotherWallet: false,
    purchaseAddress: '',
    purchaseNetwork: '',
  }
}

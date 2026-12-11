import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createWallet, updateWallet } from '@/shared/api/wallets-client'
import type { CreateWalletRequest, UpdateWalletRequest, Wallet } from '@/shared/contracts/wallets'
import { notify } from '@/shared/lib/notify'
import { queryKeys } from '@/shared/query/keys'

export function useCreateWallet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateWalletRequest) => createWallet(input),
    onSuccess: (wallet: Wallet) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wallets.list(wallet.userId) })
      notify.success('Carteira salva.', {
        description: wallet.isPrimary ? 'Carteira principal atualizada.' : 'Carteira secundária adicionada.',
      })
    },
  })
}

export function useUpdateWallet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ walletId, input }: { walletId: string; input: UpdateWalletRequest }) =>
      updateWallet(walletId, input),
    onSuccess: (wallet: Wallet) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wallets.list(wallet.userId) })
      notify.success('Carteira salva.', {
        description: 'Os dados da carteira foram atualizados.',
      })
    },
  })
}

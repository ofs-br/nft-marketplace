import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import type { Wallet } from '@/shared/contracts/wallets'
import { applyWalletError } from '../lib/wallet-errors'
import { toWalletPayload, walletToFormValues } from '../lib/wallet-form-values'
import { useCreateWallet, useUpdateWallet } from '../hooks/use-wallets-mutations'
import { walletFormSchema, type WalletFormValues } from '../wallet-schema'
import { emptyWalletFormValues } from '../wallet-schema'
import { WalletFields } from './wallet-fields'

export function PrimaryWalletForm({ wallet }: { wallet?: Wallet }) {
  const createWallet = useCreateWallet()
  const updateWallet = useUpdateWallet()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const form = useForm<WalletFormValues>({
    resolver: zodResolver(walletFormSchema),
    defaultValues: wallet ? walletToFormValues(wallet) : emptyWalletFormValues(),
    reValidateMode: 'onChange',
  })

  const isSubmitting = createWallet.isPending || updateWallet.isPending
  const hasWallet = Boolean(wallet)

  const onSubmit = async (values: WalletFormValues) => {
    setSubmitError(null)
    const payload = toWalletPayload(values)

    try {
      const saved = wallet
        ? await updateWallet.mutateAsync({
            walletId: wallet.id,
            input: payload,
          })
        : await createWallet.mutateAsync({ ...payload, isPrimary: true })
      form.reset(walletToFormValues(saved))
    } catch (error) {
      setSubmitError(applyWalletError(error, form.setError))
    }
  }

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-gutter-lg"
      >
        <WalletFields disabled={isSubmitting} />

        {submitError ? (
          <p role="alert" className="font-mono text-label-sm text-error">
            {submitError}
          </p>
        ) : null}

        <div>
          <Button
            type="submit"
            className="h-control w-control-save rounded-control px-0 text-label-md font-bold"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? 'Salvando...' : 'Salvar carteira'}
          </Button>
        </div>

        {!hasWallet ? (
          <p className="font-mono text-body-sm text-text-muted">
            Cadastre sua carteira principal para usá-la no pagamento.
          </p>
        ) : null}
      </form>
    </Form>
  )
}

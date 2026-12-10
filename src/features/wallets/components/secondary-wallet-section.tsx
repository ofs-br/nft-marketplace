import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import type { Wallet } from '@/shared/contracts/wallets'
import { applyWalletError } from '../lib/wallet-errors'
import { toWalletPayload } from '../lib/wallet-form-values'
import { useCreateWallet } from '../hooks/use-wallets-mutations'
import {
  emptyWalletFormValues,
  walletFormSchema,
  type WalletFormValues,
} from '../wallet-schema'
import { WalletFields } from './wallet-fields'

function secondaryDefaults(primary?: Wallet): WalletFormValues {
  if (!primary) {
    return { ...emptyWalletFormValues(), label: 'Carteira secundária' }
  }
  return {
    ...emptyWalletFormValues(),
    label: 'Carteira secundária',
    nickname: 'Secundária',
    profileName: primary.profileName ?? '',
    referralCode: primary.referralCode ?? '',
    email: primary.email ?? '',
    ensName: (primary.ensName ?? '').replace(/\.eth$/i, ''),
  }
}

interface SecondaryWalletFormProps {
  primary?: Wallet
  sameAsPrimary: boolean
  onCancel: () => void
  onSaved: () => void
}

function SecondaryWalletForm({
  primary,
  sameAsPrimary,
  onCancel,
  onSaved,
}: SecondaryWalletFormProps) {
  const createWallet = useCreateWallet()
  const form = useForm<WalletFormValues>({
    resolver: zodResolver(walletFormSchema),
    defaultValues: secondaryDefaults(primary),
    reValidateMode: 'onChange',
  })
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    if (!primary) return
    if (sameAsPrimary) {
      form.setValue('network', primary.network, { shouldValidate: true })
      form.setValue('address', primary.address, { shouldValidate: true })
      form.setValue('secondaryAddress', '')
      form.setValue('walletType', primary.walletType ?? '', { shouldValidate: true })
      form.setValue('profileName', primary.profileName ?? '', { shouldValidate: true })
      form.setValue('referralCode', primary.referralCode ?? '', { shouldValidate: true })
      form.setValue('email', primary.email ?? '', { shouldValidate: true })
      form.setValue('ensName', (primary.ensName ?? '').replace(/\.eth$/i, ''), {
        shouldValidate: true,
      })
      return
    }
    form.setValue('address', '')
  }, [form, primary, sameAsPrimary])

  const onSubmit = async (values: WalletFormValues) => {
    setSubmitError(null)
    try {
      await createWallet.mutateAsync({
        ...toWalletPayload(values),
        isPrimary: false,
      })
      form.reset(secondaryDefaults(primary))
      onSaved()
    } catch (error) {
      setSubmitError(applyWalletError(error, form.setError))
    }
  }

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-gutter-lg border-t border-outline pt-gutter-lg"
      >
        <WalletFields
          disabled={createWallet.isPending || sameAsPrimary}
          addressDisabled={sameAsPrimary}
        />

        {submitError ? (
          <p role="alert" className="font-mono text-label-sm text-error">
            {submitError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <Button
            type="submit"
            className="h-control w-control-save rounded-control px-0 text-label-md font-bold"
            disabled={createWallet.isPending}
            aria-busy={createWallet.isPending}
          >
            {createWallet.isPending ? 'Salvando...' : 'Salvar carteira'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={createWallet.isPending}
          >
            Cancelar
          </Button>
        </div>
      </form>
    </Form>
  )
}

interface SecondaryWalletSectionProps {
  primary?: Wallet
  secondary?: Wallet
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SecondaryWalletSection({
  primary,
  secondary,
  open,
  onOpenChange,
}: SecondaryWalletSectionProps) {
  const [sameAsPrimary, setSameAsPrimary] = useState(false)

  const actionLabel = open ? 'Cancelar' : 'Adicionar'

  return (
    <section
      id="carteira-secundaria"
      aria-labelledby="secondary-wallet-title"
      className="scroll-mt-gutter-xl border-t border-outline pt-gutter-lg"
    >
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h2
            id="secondary-wallet-title"
            className="font-mono text-title-md font-bold text-foreground"
          >
            Carteira secundária
          </h2>
          {!secondary ? (
            <p className="font-mono text-body-sm text-text-muted">
              Você ainda não adicionou uma carteira secundária.
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md">
          {primary && !secondary ? (
            <label className="flex items-center gap-gutter-sm font-mono text-label-md text-foreground">
              <input
                type="radio"
                name="secondary-wallet-mode"
                checked={sameAsPrimary}
                onChange={() => {
                  setSameAsPrimary(true)
                  onOpenChange(true)
                }}
                className="h-icon-xs w-icon-xs accent-primary"
              />
              Igual à carteira principal
            </label>
          ) : null}
          {!secondary ? (
            <button
              type="button"
              onClick={() => onOpenChange(!open)}
              className="font-mono text-label-lg font-medium text-accent transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {actionLabel}
            </button>
          ) : null}
        </div>
      </div>

      {secondary ? (
        <dl className="mt-gutter-md grid gap-gutter-sm rounded-control border border-outline bg-surface-raised p-gutter-md font-mono text-body-sm">
          <div className="flex flex-wrap items-baseline gap-gutter-sm">
            <dt className="text-text-muted">Apelido</dt>
            <dd className="text-foreground">
              {secondary.nickname ?? secondary.label}
            </dd>
          </div>
          <div className="flex flex-wrap items-baseline gap-gutter-sm">
            <dt className="text-text-muted">Endereço</dt>
            <dd className="break-all text-foreground">{secondary.address}</dd>
          </div>
          <div className="flex flex-wrap items-baseline gap-gutter-sm">
            <dt className="text-text-muted">Rede</dt>
            <dd className="text-foreground">{secondary.network}</dd>
          </div>
        </dl>
      ) : open ? (
        <SecondaryWalletForm
          primary={primary}
          sameAsPrimary={sameAsPrimary}
          onCancel={() => {
            setSameAsPrimary(false)
            onOpenChange(false)
          }}
          onSaved={() => {
            setSameAsPrimary(false)
            onOpenChange(false)
          }}
        />
      ) : null}
    </section>
  )
}

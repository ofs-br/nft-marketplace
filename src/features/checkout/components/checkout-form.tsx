import type { FormEvent } from 'react'
import { ChevronDown } from 'lucide-react'
import type { UseFormReturn } from 'react-hook-form'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { walletNetworkSchema, type WalletNetwork } from '@/shared/contracts/wallets'
import { walletTypeLabels } from '@/features/wallets/wallet-schema'
import type { CheckoutFormValues } from '../lib/checkout-schema'

const controlClassName =
  'w-full rounded-checkout-field border border-outline bg-transparent px-3 font-mono text-body-md text-foreground placeholder:text-text-muted focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/40 aria-invalid:border-error aria-invalid:ring-error/20'

// `Input` has `h-control-sm` (36px) in its base classes and Tailwind emits
// that utility after `h-control`, so the checkout controls need the important
// modifier to keep the 40px control height defined by the design system.
const inputClassName = `h-control! ${controlClassName}`

// The ENS suffix and its input share one bordered shell so the focus ring is
// drawn around the whole control instead of being cut off by the suffix.
const ensInputClassName =
  'h-full! min-w-0 flex-1 rounded-none! border-0! bg-transparent px-3 font-mono text-body-md text-foreground outline-none placeholder:text-text-muted focus-visible:ring-0! aria-invalid:ring-0!'

const labelClassName = 'font-mono text-label-lg font-normal leading-none text-foreground'

const networks = walletNetworkSchema.options

function RequiredMark() {
  return (
    <>
      <span aria-hidden="true" className="text-coral">
        *
      </span>
      <span className="sr-only"> obrigatório</span>
    </>
  )
}

function SelectField({
  form,
  name,
  label,
  placeholder,
  options,
  disabled,
}: {
  form: UseFormReturn<CheckoutFormValues>
  name: 'network' | 'walletType' | 'purchaseNetwork'
  label: string
  placeholder: string
  options: Array<{ value: string; label: string }>
  disabled?: boolean
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="gap-0">
          <FormLabel className={labelClassName}>
            {label} <RequiredMark />
          </FormLabel>
          <div className="relative mt-2">
            <FormControl>
              <select
                {...field}
                value={field.value ?? ''}
                disabled={disabled}
                className={`${inputClassName} appearance-none pr-9 ${field.value ? 'text-foreground' : 'text-text-muted'}`}
              >
                <option value="" disabled className="bg-card text-text-muted">
                  {placeholder}
                </option>
                {options.map((option) => (
                  <option key={option.value} value={option.value} className="bg-card text-foreground">
                    {option.label}
                  </option>
                ))}
              </select>
            </FormControl>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-foreground"
            />
          </div>
          <FormMessage role="alert" className="mt-1 font-mono text-helper" />
        </FormItem>
      )}
    />
  )
}

function TextField({
  form,
  name,
  label,
  type = 'text',
  autoComplete,
  placeholder,
  disabled,
  required = true,
}: {
  form: UseFormReturn<CheckoutFormValues>
  name: Exclude<keyof CheckoutFormValues, 'useAnotherWallet'>
  label: string
  type?: string
  autoComplete?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="gap-0">
          <FormLabel className={required ? labelClassName : `${labelClassName} sr-only`}>
            {label} {required ? <RequiredMark /> : null}
          </FormLabel>
          <FormControl>
            <Input
              {...field}
              value={field.value ?? ''}
              type={type}
              autoComplete={autoComplete}
              placeholder={placeholder}
              spellCheck={false}
              className={`${inputClassName} ${required ? 'mt-2' : 'mt-0'}`}
              disabled={disabled}
            />
          </FormControl>
          <FormMessage role="alert" className="mt-1 font-mono text-helper" />
        </FormItem>
      )}
    />
  )
}

interface CheckoutFormProps {
  form: UseFormReturn<CheckoutFormValues>
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  disabled?: boolean
}

/**
 * Desktop collector form. The primary wallet fields are saved as a diff along
 * with the profile before the order is created; "Usar outra carteira?" opens
 * the ad-hoc wallet used only for this purchase.
 */
export function CheckoutForm({ form, onSubmit, disabled }: CheckoutFormProps) {
  const useAnotherWallet = form.watch('useAnotherWallet')

  const toggleAnotherWallet = (checked: boolean) => {
    form.setValue('useAnotherWallet', checked, { shouldValidate: true })
    if (checked) {
      const network = form.getValues('network') as WalletNetwork | '' | undefined
      form.setValue(
        'purchaseNetwork',
        form.getValues('purchaseNetwork') || network || 'Ethereum',
        { shouldValidate: true },
      )
    } else {
      form.setValue('purchaseAddress', '')
    }
  }

  return (
    <Form {...form}>
      <form id="checkout-form" onSubmit={onSubmit} noValidate>
        <fieldset disabled={disabled} className="m-0 min-w-0 border-0 p-0">
          <h2 className="font-mono text-checkout-heading font-bold text-foreground">
            Perfil do colecionador
          </h2>

          <div className="mt-3 grid gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              <TextField
                form={form}
                name="displayName"
                label="Nome de exibição"
                autoComplete="name"
              />

              <SelectField
                form={form}
                name="network"
                label="Rede"
                placeholder="Selecione uma rede"
                options={networks.map((network) => ({ value: network, label: network }))}
                disabled={disabled}
              />

              <TextField
                form={form}
                name="address"
                label="Endereço da carteira"
                placeholder="Endereço 0x da carteira"
                autoComplete="off"
              />

              <SelectField
                form={form}
                name="walletType"
                label="Tipo de carteira"
                placeholder="Selecione uma carteira"
                options={Object.entries(walletTypeLabels).map(([value, label]) => ({
                  value,
                  label,
                }))}
                disabled={disabled}
              />

              <TextField
                form={form}
                name="email"
                label="E-mail"
                type="email"
                autoComplete="email"
              />
            </div>

            <div className="space-y-3">
              <TextField
                form={form}
                name="username"
                label="Nome de usuário"
                autoComplete="username"
              />

              <TextField
                form={form}
                name="profileName"
                label="Nome do perfil"
                autoComplete="off"
              />

              <TextField
                form={form}
                name="secondaryAddress"
                label="ENS ou carteira secundária (opcional)"
                placeholder="ENS ou carteira secundária (opcional)"
                autoComplete="off"
                required={false}
              />

              <TextField
                form={form}
                name="referralCode"
                label="Código de indicação"
                autoComplete="off"
              />

              <FormField
                control={form.control}
                name="ensName"
                render={({ field }) => (
                  <FormItem className="gap-0">
                    <FormLabel className={labelClassName}>
                      Nome ENS <RequiredMark />
                    </FormLabel>
                    <div className="group mt-gutter-md flex h-control w-full items-stretch overflow-hidden rounded-checkout-field border border-outline transition-colors duration-state-change ease-state-change focus-within:border-ring focus-within:ring-1 focus-within:ring-ring/40 has-[[aria-invalid=true]]:border-error! has-[[aria-invalid=true]]:ring-error/20!">
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ''}
                          autoComplete="off"
                          spellCheck={false}
                          disabled={disabled}
                          className={ensInputClassName}
                        />
                      </FormControl>
                      <span
                        aria-hidden="true"
                        className="flex w-ens-suffix shrink-0 items-center justify-center border-l border-outline font-mono text-label-lg text-foreground group-has-[[aria-invalid=true]]:border-error!"
                      >
                        .eth
                      </span>
                    </div>
                    <FormMessage role="alert" className="mt-1 font-mono text-helper" />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <label className="mt-6 flex w-fit cursor-pointer items-center gap-2 font-mono text-label-lg text-foreground">
            <input
              type="checkbox"
              checked={useAnotherWallet}
              onChange={(event) => toggleAnotherWallet(event.target.checked)}
              disabled={disabled}
              className="size-checkout-radio shrink-0 cursor-pointer appearance-none rounded-full border-2 border-primary bg-transparent checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
            Usar outra carteira?
          </label>

          {useAnotherWallet ? (
            <div className="mt-4 grid gap-4 rounded-checkout-field border border-outline-variant bg-surface-soft/40 p-4 lg:grid-cols-2">
              <SelectField
                form={form}
                name="purchaseNetwork"
                label="Rede da compra"
                placeholder="Selecione uma rede"
                options={networks.map((network) => ({ value: network, label: network }))}
                disabled={disabled}
              />
              <TextField
                form={form}
                name="purchaseAddress"
                label="Endereço da carteira para esta compra"
                placeholder="Endereço 0x da carteira"
                autoComplete="off"
              />
            </div>
          ) : null}

          <FormField
            control={form.control}
            name="bio"
            render={({ field }) => (
              <FormItem className="mt-6 max-w-mobile gap-0">
                <FormLabel className={labelClassName}>
                  Observação do colecionador (opcional)
                </FormLabel>
                <FormControl>
                  <textarea
                    {...field}
                    value={field.value ?? ''}
                    disabled={disabled}
                    className={`${controlClassName} mt-2 h-checkout-note resize-none py-3`}
                  />
                </FormControl>
                <FormMessage role="alert" className="mt-1 font-mono text-helper" />
              </FormItem>
            )}
          />
        </fieldset>
      </form>
    </Form>
  )
}

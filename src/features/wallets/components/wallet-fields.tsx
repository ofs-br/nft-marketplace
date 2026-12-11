import { ChevronDown } from 'lucide-react'
import { useFormContext } from 'react-hook-form'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { cn } from '@/shared/lib/utils'
import { walletTypeLabels } from '../wallet-schema'
import type { WalletFormValues } from '../wallet-schema'

export const walletInputClassName =
  'h-control rounded-control border-outline bg-background px-4 font-mono text-body-md text-foreground placeholder:text-text-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-error aria-invalid:ring-error/20'

export function WalletRequiredAsterisk() {
  return (
    <>
      <span aria-hidden="true" className="text-coral">
        *
      </span>
      <span className="sr-only"> obrigatório</span>
    </>
  )
}

const fieldLabelClassName =
  'font-mono text-label-sm font-medium text-text-secondary'

function WalletTextField({
  name,
  label,
  required,
  type = 'text',
  inputMode,
  autoComplete,
  placeholder,
  disabled,
}: {
  name: keyof WalletFormValues
  label: string
  required?: boolean
  type?: string
  inputMode?: 'text' | 'email' | 'url'
  autoComplete?: string
  placeholder?: string
  disabled?: boolean
}) {
  const form = useFormContext<WalletFormValues>()

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className={fieldLabelClassName}>
            {label}
            {required ? <> <WalletRequiredAsterisk /></> : null}
          </FormLabel>
          <FormControl>
            <Input
              {...field}
              type={type}
              inputMode={inputMode}
              autoComplete={autoComplete}
              placeholder={placeholder}
              spellCheck={false}
              className={walletInputClassName}
              disabled={disabled}
            />
          </FormControl>
          <FormMessage role="alert" className="text-helper" />
        </FormItem>
      )}
    />
  )
}

function WalletSelectField({
  name,
  label,
  placeholder,
  options,
  disabled,
  onChange,
}: {
  name: 'network' | 'walletType'
  label: string
  placeholder: string
  options: Array<{ value: string; label: string }>
  disabled?: boolean
  onChange?: (value: string) => void
}) {
  const form = useFormContext<WalletFormValues>()

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className={fieldLabelClassName}>
            {label} <WalletRequiredAsterisk />
          </FormLabel>
          <div className="relative">
            <FormControl>
              <select
                {...field}
                value={field.value ?? ''}
                onChange={(event) => {
                  field.onChange(event)
                  onChange?.(event.target.value)
                }}
                disabled={disabled}
                className={cn(
                  walletInputClassName,
                  'w-full appearance-none pr-10',
                  field.value ? 'text-foreground' : 'text-text-muted',
                )}
              >
                <option value="" disabled className="bg-card text-text-muted">
                  {placeholder}
                </option>
                {options.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-card text-foreground"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </FormControl>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-foreground"
            />
          </div>
          <FormMessage role="alert" className="text-helper" />
        </FormItem>
      )}
    />
  )
}

function EnsField({ disabled }: { disabled?: boolean }) {
  const form = useFormContext<WalletFormValues>()

  return (
    <FormField
      control={form.control}
      name="ensName"
      render={({ field }) => (
        <FormItem>
          <FormLabel className={fieldLabelClassName}>
            Nome ENS <WalletRequiredAsterisk />
          </FormLabel>
          <div className="flex">
            <span
              aria-hidden="true"
              className="flex h-control w-ens-suffix shrink-0 items-center justify-center rounded-l-control border border-r-0 border-outline bg-surface-soft font-mono text-label-md text-foreground"
            >
              .eth
            </span>
            <FormControl>
              <Input
                {...field}
                spellCheck={false}
                autoComplete="off"
                className={cn(walletInputClassName, 'rounded-l-none')}
                disabled={disabled}
              />
            </FormControl>
          </div>
          <FormMessage role="alert" className="text-helper" />
        </FormItem>
      )}
    />
  )
}

export interface WalletFieldsProps {
  disabled?: boolean
  showAddressFields?: boolean
  addressDisabled?: boolean
  onNetworkChange?: (value: string) => void
}

export function WalletFields({
  disabled,
  showAddressFields = true,
  addressDisabled,
  onNetworkChange,
}: WalletFieldsProps) {
  return (
    <div className="grid gap-gutter-lg md:grid-cols-2">
      <WalletTextField
        name="label"
        label="Nome de exibição"
        required
        autoComplete="off"
        disabled={disabled}
      />
      <WalletTextField
        name="nickname"
        label="Apelido da carteira"
        required
        autoComplete="off"
        disabled={disabled}
      />
      <WalletSelectField
        name="network"
        label="Rede"
        placeholder="Selecione uma rede"
        options={[
          { value: 'Ethereum', label: 'Ethereum' },
          { value: 'Polygon', label: 'Polygon' },
          { value: 'Solana', label: 'Solana' },
        ]}
        disabled={disabled || addressDisabled}
        onChange={onNetworkChange}
      />
      <WalletTextField
        name="profileName"
        label="Nome do perfil"
        required
        autoComplete="off"
        disabled={disabled}
      />
      {showAddressFields ? (
        <>
          <WalletTextField
            name="address"
            label="Endereço da carteira"
            required
            placeholder="Endereço 0x da carteira"
            autoComplete="off"
            disabled={disabled || addressDisabled}
          />
          <WalletTextField
            name="secondaryAddress"
            label="ENS ou carteira secundária (opcional)"
            placeholder="Opcional"
            autoComplete="off"
            disabled={disabled}
          />
        </>
      ) : null}
      <WalletSelectField
        name="walletType"
        label="Tipo de carteira"
        placeholder="Selecione uma carteira"
        options={Object.entries(walletTypeLabels).map(([value, label]) => ({
          value,
          label,
        }))}
        disabled={disabled}
      />
      <WalletTextField
        name="referralCode"
        label="Código de indicação"
        required
        autoComplete="off"
        disabled={disabled}
      />
      <WalletTextField
        name="email"
        label="E-mail"
        required
        type="email"
        inputMode="email"
        autoComplete="email"
        disabled={disabled}
      />
      <EnsField disabled={disabled} />
    </div>
  )
}

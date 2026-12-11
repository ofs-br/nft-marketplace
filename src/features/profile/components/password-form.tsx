import { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordVisibilityButton } from '@/features/auth/components/password-visibility-button'
import { cn } from '@/shared/lib/utils'
import type { ProfileFormValues } from '../profile-schema'

const inputClassName =
  'h-control rounded-control border-outline bg-background px-4 font-mono text-body-md text-foreground placeholder:text-text-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-error aria-invalid:ring-error/20'

function PasswordInput({
  name,
  label,
  placeholder,
  autoComplete,
  disabled,
}: {
  name: 'currentPassword' | 'newPassword' | 'confirmPassword'
  label: string
  placeholder: string
  autoComplete: string
  disabled?: boolean
}) {
  const form = useFormContext<ProfileFormValues>()
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="font-mono text-label-sm font-medium text-text-secondary">
            {label}
          </FormLabel>
          <div className="relative">
            <FormControl>
              <Input
                {...field}
                type={visible ? 'text' : 'password'}
                autoComplete={autoComplete}
                placeholder={placeholder}
                className={cn(inputClassName, 'pr-12')}
                disabled={disabled}
              />
            </FormControl>
            <PasswordVisibilityButton
              visible={visible}
              onToggle={() => setVisible((current) => !current)}
            />
          </div>
          <FormMessage role="alert" className="text-helper" />
        </FormItem>
      )}
    />
  )
}

export function PasswordFields({ disabled }: { disabled?: boolean }) {
  return (
    <section
      id="seguranca"
      aria-labelledby="profile-password-title"
      className="max-w-md scroll-mt-gutter-xl space-y-gutter-md border-t border-outline pt-gutter-lg"
    >
      <h2 id="profile-password-title" className="font-mono text-title-md font-bold text-foreground">
        Alterar senha
      </h2>
      <div className="grid gap-gutter-md">
        <PasswordInput
          name="currentPassword"
          label="Senha atual"
          placeholder="••••••••"
          autoComplete="current-password"
          disabled={disabled}
        />
        <PasswordInput
          name="newPassword"
          label="Nova senha"
          placeholder="Mínimo 8 caracteres"
          autoComplete="new-password"
          disabled={disabled}
        />
        <PasswordInput
          name="confirmPassword"
          label="Confirmar nova senha"
          placeholder="Repita a nova senha"
          autoComplete="new-password"
          disabled={disabled}
        />
      </div>
    </section>
  )
}

import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import type { Profile } from '@/shared/contracts/profile'
import { applyPasswordError, applyProfileError } from '../lib/profile-errors'
import { useChangePassword } from '../hooks/use-change-password'
import { useUpdateProfile } from '../hooks/use-update-profile'
import { profileFormSchema, type ProfileFormValues } from '../profile-schema'
import { AvatarField } from './avatar-field'
import { PasswordFields } from './password-form'

const inputClassName =
  'h-control rounded-control border-outline bg-background px-4 font-mono text-body-md text-foreground placeholder:text-text-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-error aria-invalid:ring-error/20'

function ensValue(value?: string) {
  return (value ?? '').replace(/\.eth$/i, '')
}

function toFormValues(profile: Profile): ProfileFormValues {
  return {
    name: profile.name,
    username: profile.username ?? '',
    email: profile.email,
    phone: profile.phone ?? '',
    ensName: ensValue(profile.ensName),
    walletNickname: profile.walletNickname ?? '',
    avatarUrl: profile.avatarUrl ?? '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  }
}

function RequiredAsterisk() {
  return (
    <>
      <span aria-hidden="true" className="text-coral">
        *
      </span>
      <span className="sr-only"> obrigatório</span>
    </>
  )
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const updateProfile = useUpdateProfile()
  const changePassword = useChangePassword()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: toFormValues(profile),
    reValidateMode: 'onChange',
  })

  const isSubmitting = updateProfile.isPending || changePassword.isPending || form.formState.isSubmitting

  const onSubmit = async (values: ProfileFormValues) => {
    setSubmitError(null)
    const hasPasswordInput = Boolean(values.currentPassword || values.newPassword || values.confirmPassword)

    try {
      const saved = await updateProfile.mutateAsync({
        name: values.name.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        phone: values.phone?.trim() || undefined,
        ensName: values.ensName.trim(),
        walletNickname: values.walletNickname.trim(),
        avatarUrl: values.avatarUrl?.trim() ?? '',
      })
      form.reset(toFormValues(saved))
    } catch (error) {
      setSubmitError(applyProfileError(error, form.setError))
      return
    }

    if (!hasPasswordInput) return

    try {
      await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
      form.resetField('currentPassword')
      form.resetField('newPassword')
      form.resetField('confirmPassword')
    } catch (error) {
      setSubmitError(applyPasswordError(error, form.setError))
    }
  }

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-gutter-xl">
        <div className="grid gap-gutter-lg md:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-mono text-label-sm font-medium text-text-secondary">
                  Nome de exibição <RequiredAsterisk />
                </FormLabel>
                <FormControl>
                  <Input {...field} autoComplete="name" className={inputClassName} disabled={isSubmitting} />
                </FormControl>
                <FormMessage role="alert" className="text-helper" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-mono text-label-sm font-medium text-text-secondary">
                  Nome de usuário <RequiredAsterisk />
                </FormLabel>
                <FormControl>
                  <Input {...field} autoComplete="username" className={inputClassName} disabled={isSubmitting} />
                </FormControl>
                <FormMessage role="alert" className="text-helper" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-mono text-label-sm font-medium text-text-secondary">
                  E-mail <RequiredAsterisk />
                </FormLabel>
                <FormControl>
                  <Input {...field} type="email" inputMode="email" autoComplete="email" className={inputClassName} disabled={isSubmitting} />
                </FormControl>
                <FormMessage role="alert" className="text-helper" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-mono text-label-sm font-medium text-text-secondary">
                  Telefone
                </FormLabel>
                <FormControl>
                  <Input {...field} type="tel" inputMode="tel" autoComplete="tel" className={inputClassName} disabled={isSubmitting} />
                </FormControl>
                <FormMessage role="alert" className="text-helper" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="ensName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-mono text-label-sm font-medium text-text-secondary">
                  Nome ENS <RequiredAsterisk />
                </FormLabel>
                <div className="flex">
                  <FormControl>
                    <Input
                      {...field}
                      autoComplete="off"
                      spellCheck={false}
                      className={`${inputClassName} rounded-r-none border-r-0`}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <span
                    aria-hidden="true"
                    className="flex h-control w-ens-suffix shrink-0 items-center justify-center rounded-r-control border border-outline bg-surface-soft font-mono text-label-md text-text-secondary"
                  >
                    .eth
                  </span>
                </div>
                <FormMessage role="alert" className="text-helper" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="walletNickname"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-mono text-label-sm font-medium text-text-secondary">
                  Apelido da carteira <RequiredAsterisk />
                </FormLabel>
                <FormControl>
                  <Input {...field} autoComplete="off" className={inputClassName} disabled={isSubmitting} />
                </FormControl>
                <FormMessage role="alert" className="text-helper" />
              </FormItem>
            )}
          />

          <div className="md:col-span-2">
            <AvatarField disabled={isSubmitting} />
          </div>
        </div>

        <PasswordFields disabled={isSubmitting} />

        {submitError ? (
          <p role="alert" className="font-mono text-label-sm text-error">
            {submitError}
          </p>
        ) : null}

        <div>
          <Button
            type="submit"
            className="h-control w-control-save rounded-control px-0 text-label-lg font-bold"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? 'Salvando...' : 'Salvar'}
          </Button>
        </div>
      </form>
    </Form>
  )
}

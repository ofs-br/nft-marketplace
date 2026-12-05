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
import { cn } from '@/shared/lib/utils'
import { applySignupError } from '../auth-errors'
import { authInputClassName } from '../auth-input'
import { useSignup } from '../hooks/use-signup'
import {
  signupFormSchema,
  type SignupFormValues,
} from '../signup-schema'
import { PasswordVisibilityButton } from './password-visibility-button'

interface SignupFormProps {
  className?: string
  onSuccess?: () => void
}

export function SignupForm({ className, onSuccess }: SignupFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const mutation = useSignup({ onSuccess })
  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    reValidateMode: 'onChange',
  })

  const onSubmit = async (values: SignupFormValues) => {
    setSubmitError(null)
    try {
      await mutation.mutateAsync({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      })
    } catch (error) {
      setSubmitError(applySignupError(error, form.setError))
    }
  }

  const isSubmitting = mutation.isPending || form.formState.isSubmitting

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn('flex flex-col gap-3', className)}
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Nome de usuário</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  autoComplete="name"
                  required
                  placeholder="Nome de usuário"
                  className={authInputClassName}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage className="text-helper" />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">E-mail</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  placeholder="Digite seu e-mail"
                  className={authInputClassName}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage className="text-helper" />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Senha</FormLabel>
              <div className="relative">
                <FormControl>
                  <Input
                    {...field}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    placeholder="Senha"
                    className={cn(authInputClassName, 'pr-12')}
                    disabled={isSubmitting}
                  />
                </FormControl>
                <PasswordVisibilityButton
                  visible={showPassword}
                  onToggle={() => setShowPassword((visible) => !visible)}
                />
              </div>
              <FormMessage className="text-helper" />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Confirmar senha</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="password"
                  autoComplete="new-password"
                  required
                  placeholder="Confirmar senha"
                  className={authInputClassName}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage className="text-helper" />
            </FormItem>
          )}
        />

        {submitError ? (
          <p role="alert" className="font-mono text-label-sm text-error">
            {submitError}
          </p>
        ) : null}

        <Button
          type="submit"
          className="mt-3 h-control-lg w-full rounded-control bg-primary text-body-lg font-bold text-primary-foreground hover:bg-accent"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Criando conta...' : 'Criar conta'}
        </Button>
      </form>
    </Form>
  )
}

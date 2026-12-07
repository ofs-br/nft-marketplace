import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { notify } from '@/shared/lib/notify'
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
import { authInputClassName } from '../auth-input'
import { applyLoginError } from '../login-errors'
import { useLogin } from '../hooks/use-login'
import { loginFormSchema, type LoginFormValues } from '../login-schema'
import { PasswordVisibilityButton } from './password-visibility-button'

interface LoginFormProps {
  className?: string
  onSuccess?: () => void
}

export function LoginForm({ className, onSuccess }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const mutation = useLogin({ onSuccess })
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
    reValidateMode: 'onChange',
  })

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null)
    try {
      await mutation.mutateAsync({
        email: values.email.trim(),
        password: values.password,
      })
    } catch (error) {
      setSubmitError(applyLoginError(error, form.setError))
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
                    autoComplete="current-password"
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

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() =>
              notify.info('A recuperação de senha estará disponível em breve.')
            }
            className="rounded-sm font-mono text-helper text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Esqueceu a senha?
          </button>
        </div>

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
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </Button>
      </form>
    </Form>
  )
}

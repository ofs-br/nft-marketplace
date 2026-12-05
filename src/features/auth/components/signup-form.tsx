import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff } from 'lucide-react'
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
import { useSignup } from '../hooks/use-signup'
import {
  signupFormSchema,
  type SignupFormValues,
} from '../signup-schema'

const inputClassName =
  'h-control rounded-control border-input bg-transparent px-4 font-mono text-body-sm text-foreground placeholder:text-secondary focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-error aria-invalid:ring-error/20'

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
                  className={inputClassName}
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
                  className={inputClassName}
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
                    className={cn(inputClassName, 'pr-12')}
                    disabled={isSubmitting}
                  />
                </FormControl>
                <button
                  type="button"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-1 top-1 flex h-control-xs w-control-xs items-center justify-center rounded-sm text-secondary transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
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
                  className={inputClassName}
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

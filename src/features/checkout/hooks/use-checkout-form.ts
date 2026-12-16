import { useEffect, useRef } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { Profile } from '@/shared/contracts/profile'
import type { Wallet } from '@/shared/contracts/wallets'
import { checkoutFormSchema, emptyCheckoutFormValues, type CheckoutFormValues } from '../lib/checkout-schema'
import { toCheckoutFormValues } from '../lib/checkout-values'

export function useCheckoutForm(profile?: Profile, wallet?: Wallet) {
  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: emptyCheckoutFormValues(),
    reValidateMode: 'onChange',
  })
  const prefilledKey = useRef<string | null>(null)

  useEffect(() => {
    if (!profile && !wallet) return
    const key = `${profile?.userId ?? 'unknown'}:${wallet?.id ?? 'none'}`
    if (prefilledKey.current === key) return
    prefilledKey.current = key
    form.reset(toCheckoutFormValues(profile, wallet))
  }, [form, profile, wallet])

  return form
}

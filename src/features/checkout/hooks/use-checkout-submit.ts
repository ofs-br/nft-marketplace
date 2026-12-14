import { useCallback, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { UseFormReturn } from 'react-hook-form'
import { createQuote } from '@/shared/api/quote-client'
import { createOrder, getCheckoutIdempotencyKey } from '@/shared/api/orders-client'
import { updateProfile } from '@/shared/api/profile-client'
import { updateWallet } from '@/shared/api/wallets-client'
import type { Cart } from '@/shared/contracts/cart'
import type { CheckoutWallet, CreateOrderRequest, Order } from '@/shared/contracts/orders'
import type { Profile } from '@/shared/contracts/profile'
import type { Quote } from '@/shared/contracts/quote'
import type { Wallet } from '@/shared/contracts/wallets'
import { queryKeys } from '@/shared/query/keys'
import {
  applyCheckoutProfileError,
  applyCheckoutWalletError,
  checkoutErrorMessage,
  isQuoteConflict,
  isTransientError,
} from '../lib/checkout-errors'
import type { CheckoutFormValues } from '../lib/checkout-schema'
import {
  buildProfilePatch,
  buildWalletPatch,
} from '../lib/checkout-values'
import { quoteChanges, quotesEquivalent, type QuoteChange } from '../lib/quote-compare'

export interface QuoteChallenge {
  quote: Quote
  changes: QuoteChange[]
  wallet: CheckoutWallet
}

interface SubmitInput {
  wallet: CheckoutWallet
  /** Present on desktop, where the collector form is part of the checkout. */
  values?: CheckoutFormValues
}

interface UseCheckoutSubmitOptions {
  userId: string
  cart?: Cart
  quote?: Quote
  profile?: Profile
  primaryWallet?: Wallet
  form?: UseFormReturn<CheckoutFormValues>
  onOrderCreated: (order: Order) => void
}

function quotePayload(cart: Cart) {
  const couponCode = cart.couponCode?.trim()
  return couponCode ? { couponCode } : {}
}

export function useCheckoutSubmit({
  userId,
  cart,
  quote,
  profile,
  primaryWallet,
  form,
  onOrderCreated,
}: UseCheckoutSubmitOptions) {
  const queryClient = useQueryClient()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [challenge, setChallenge] = useState<QuoteChallenge | null>(null)

  const quoteKey = cart
    ? queryKeys.quote.current(cart.id, cart.couponCode?.trim() || undefined)
    : queryKeys.quote.all()

  const fetchFreshQuote = useCallback(
    async (targetCart: Cart) => {
      const fresh = await createQuote(quotePayload(targetCart))
      queryClient.setQueryData(
        queryKeys.quote.current(targetCart.id, targetCart.couponCode?.trim() || undefined),
        fresh,
      )
      return fresh
    },
    [queryClient],
  )

  const saveFormDiffs = useCallback(
    async (values: CheckoutFormValues) => {
      const profilePatch = buildProfilePatch(values, profile)
      if (profilePatch) {
        try {
          const nextProfile = await updateProfile(profilePatch)
          queryClient.setQueryData(queryKeys.profile.current(userId), nextProfile)
          void queryClient.invalidateQueries({ queryKey: queryKeys.profile.all() })
        } catch (error) {
          const mapped = applyCheckoutProfileError(error, form ? form.setError : () => undefined)
          setSubmitError(mapped ?? checkoutErrorMessage(error, 'Não foi possível salvar o perfil.'))
          return false
        }
      }

      const walletPatch = buildWalletPatch(values, primaryWallet)
      if (walletPatch && primaryWallet) {
        try {
          const nextWallet = await updateWallet(primaryWallet.id, walletPatch)
          queryClient.setQueryData<Wallet[]>(queryKeys.wallets.list(userId), (current) =>
            current?.map((wallet) => (wallet.id === nextWallet.id ? nextWallet : wallet)),
          )
          void queryClient.invalidateQueries({ queryKey: queryKeys.wallets.all() })
        } catch (error) {
          const mapped = applyCheckoutWalletError(error, form ? form.setError : () => undefined)
          setSubmitError(mapped ?? checkoutErrorMessage(error, 'Não foi possível salvar a carteira.'))
          return false
        }
      }

      return true
    },
    [form, primaryWallet, profile, queryClient, userId],
  )

  const placeOrder = useCallback(
    async (targetCart: Cart, freshQuote: Quote, wallet: CheckoutWallet) => {
      const basePayload: CreateOrderRequest = {
        quoteVersion: freshQuote.version,
        cartId: targetCart.id,
        ...quotePayload(targetCart),
        wallet,
      }

      let order: Order
      try {
        order = await createOrder(basePayload, {
          idempotencyKey: getCheckoutIdempotencyKey(basePayload),
        })
      } catch (error) {
        if (isTransientError(error)) {
          // Network timeout: the mock may already have persisted the order, so
          // the retry reuses the same key to recover it instead of duplicating.
          order = await createOrder(basePayload, {
            idempotencyKey: getCheckoutIdempotencyKey(basePayload),
          })
        } else if (isQuoteConflict(error)) {
          const retryQuote = await fetchFreshQuote(targetCart)
          if (!quotesEquivalent(freshQuote, retryQuote)) {
            setChallenge({
              quote: retryQuote,
              changes: quoteChanges(freshQuote, retryQuote),
              wallet,
            })
            return
          }
          const retryPayload: CreateOrderRequest = { ...basePayload, quoteVersion: retryQuote.version }
          order = await createOrder(retryPayload, {
            idempotencyKey: getCheckoutIdempotencyKey(retryPayload),
          })
        } else {
          throw error
        }
      }

      void queryClient.invalidateQueries({ queryKey: quoteKey })
      setSubmitError(null)
      onOrderCreated(order)
    },
    [fetchFreshQuote, onOrderCreated, queryClient, quoteKey],
  )

  const run = useCallback(
    async ({ wallet, values }: SubmitInput) => {
      if (!cart) {
        setSubmitError('Seu carrinho não está disponível. Volte ao carrinho e tente novamente.')
        return
      }

      setSubmitting(true)
      setSubmitError(null)
      try {
        if (values && !(await saveFormDiffs(values))) return

        const freshQuote = await fetchFreshQuote(cart)
        if (!quotesEquivalent(quote, freshQuote)) {
          setChallenge({ quote: freshQuote, changes: quoteChanges(quote, freshQuote), wallet })
          return
        }

        await placeOrder(cart, freshQuote, wallet)
      } catch (error) {
        setSubmitError(checkoutErrorMessage(error, 'Não foi possível concluir a compra. Tente novamente.'))
      } finally {
        setSubmitting(false)
      }
    },
    [cart, fetchFreshQuote, placeOrder, quote, saveFormDiffs],
  )

  const confirmQuoteChange = useCallback(async () => {
    if (!challenge || !cart) return
    const target = challenge
    setChallenge(null)
    setSubmitting(true)
    setSubmitError(null)
    try {
      await placeOrder(cart, target.quote, target.wallet)
    } catch (error) {
      setSubmitError(checkoutErrorMessage(error, 'Não foi possível concluir a compra. Tente novamente.'))
    } finally {
      setSubmitting(false)
    }
  }, [cart, challenge, placeOrder])

  const cancelQuoteChange = useCallback(() => {
    setChallenge(null)
    if (cart) void queryClient.invalidateQueries({ queryKey: quoteKey })
  }, [cart, queryClient, quoteKey])

  return {
    submitting,
    submitError,
    challenge,
    submit: run,
    confirmQuoteChange,
    cancelQuoteChange,
    clearSubmitError: () => setSubmitError(null),
  }
}

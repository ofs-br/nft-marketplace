import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useQueries } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog, ConfirmSheet } from '@/components/shared/confirm'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Skeleton } from '@/components/shared/skeleton'
import { getNftDetail } from '@/shared/api/catalog-client'
import type { ApiError } from '@/shared/contracts/common'
import type { CheckoutWallet } from '@/shared/contracts/orders'
import { queryKeys } from '@/shared/query/keys'
import { isMobileViewport } from '@/shared/lib/viewport'
import { useCart } from '@/app/hooks/use-cart'
import { useCartQuote } from '@/app/hooks/use-cart-quote'
import { useAuthSession } from '@/features/auth/hooks/use-auth-session'
import { useProfile } from '@/features/profile/hooks/use-profile'
import { useWallets } from '@/features/wallets/hooks/use-wallets'
import { buildCartLines } from '@/features/cart/lib/cart-lines'
import { CheckoutConfirmation } from './checkout-confirmation'
import { CheckoutForm } from './checkout-form'
import { CheckoutSummary } from './checkout-summary'
import { CheckoutWalletSection } from './checkout-wallet-section'
import { useCheckoutForm } from '../hooks/use-checkout-form'
import { useCheckoutSubmit } from '../hooks/use-checkout-submit'
import { useOrderTracking } from '../hooks/use-order-tracking'
import { useWalletConnection } from '../hooks/use-wallet-connection'
import type { CheckoutFormValues } from '../lib/checkout-schema'
import {
  linesFromCart,
  linesFromOrder,
  totalsFromOrder,
  totalsFromQuote,
} from '../lib/checkout-lines'
import type { WalletProvider } from '../lib/wallet-providers'

function CheckoutSkeleton() {
  return (
    <div className="hidden gap-gutter-xl lg:grid lg:grid-cols-[minmax(0,1fr)_var(--spacing-checkout-summary)]">
      <div className="space-y-6">
        <Skeleton className="h-5 w-56 rounded-control" />
        <div className="grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-32 rounded-control" />
              <Skeleton className="h-control w-full rounded-checkout-field" />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-4">
        <Skeleton className="h-5 w-40 rounded-control" />
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-cart-thumb w-full rounded-control" />
        ))}
      </div>
    </div>
  )
}

function QuoteChallengePrompt({
  open,
  title,
  description,
  confirmLabel,
  busy,
  onOpenChange,
  onConfirm,
}: {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  busy: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}) {
  const mobile = isMobileViewport()
  const Confirm = mobile ? ConfirmSheet : ConfirmDialog
  return (
    <Confirm
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      cancelLabel="Revisar carrinho"
      busy={busy}
      onConfirm={onConfirm}
    />
  )
}

function MobileScreenHeader({ onBack }: { onBack: () => void }) {
  return (
    <header className="flex h-checkout-mobile-header w-full items-start gap-6">
      <button
        type="button"
        onClick={onBack}
        aria-label="Voltar ao carrinho"
        className="flex size-checkout-back shrink-0 items-center justify-center rounded-full border border-outline bg-surface-raised text-secondary transition-colors duration-state-change ease-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <ArrowLeft className="size-icon-sm" aria-hidden="true" />
      </button>
      <h1 className="pt-2 font-mono text-checkout-mobile-heading font-bold leading-none text-foreground">
        Pagamento com carteira
      </h1>
    </header>
  )
}

export function CheckoutPage() {
  const navigate = useNavigate()
  const { user } = useAuthSession()
  const userId = user?.id ?? 'anonymous'

  const cartQuery = useCart()
  const profileQuery = useProfile()
  const walletsQuery = useWallets()
  const cart = cartQuery.data
  const quoteQuery = useCartQuote(
    cart?.id,
    cart?.couponCode,
    Boolean(cart && cart.items.length > 0),
  )
  const wallets = walletsQuery.data?.items ?? []
  const primaryWallet = wallets.find((wallet) => wallet.isPrimary) ?? wallets[0]
  const profile = profileQuery.data

  const form = useCheckoutForm(profile, primaryWallet)
  const connection = useWalletConnection()
  const tracking = useOrderTracking(userId)

  const [explicitWalletId, setExplicitWalletId] = useState<string | undefined>(undefined)
  const [mobileSource, setMobileSource] = useState<'registered' | 'connected'>('registered')
  const [promptProvider, setPromptProvider] = useState<WalletProvider | null>(null)

  useEffect(() => {
    if (connection.status !== 'connected' || !connection.address || !connection.network) return
    form.setValue('useAnotherWallet', true)
    form.setValue('purchaseAddress', connection.address)
    form.setValue('purchaseNetwork', connection.network)
  }, [connection.address, connection.network, connection.status, form])

  const selectedWallet =
    wallets.find((wallet) => wallet.id === explicitWalletId) ?? primaryWallet
  const selectedWalletId = selectedWallet?.id
  const desktopAnother = form.watch('useAnotherWallet')
  const desktopAddress = form.watch('purchaseAddress')
  const desktopNetwork = form.watch('purchaseNetwork')

  const submitter = useCheckoutSubmit({
    userId,
    cart,
    quote: quoteQuery.data,
    profile,
    primaryWallet,
    form,
    onOrderCreated: tracking.start,
  })

  const detailQueries = useQueries({
    queries: (cart?.items ?? []).map((item) => ({
      queryKey: queryKeys.nfts.detail(item.nftId),
      queryFn: ({ signal }: { signal: AbortSignal }) => getNftDetail(item.nftId, signal),
      staleTime: 60_000,
    })),
  })

  const nftsById = useMemo(() => {
    const map: Record<string, (typeof detailQueries)[number]['data']> = {}
    detailQueries.forEach((query) => {
      if (query.data) map[query.data.id] = query.data
    })
    return map
  }, [detailQueries])

  const cartLines = useMemo(
    () => (cart ? linesFromCart(buildCartLines({ cart, quote: quoteQuery.data, nftsById })) : []),
    [cart, nftsById, quoteQuery.data],
  )

  const order = tracking.order
  const lines = order ? linesFromOrder(order.items) : cartLines
  const totals = order ? totalsFromOrder(order) : totalsFromQuote(quoteQuery.data)

  const mobilePurchaseWallet: CheckoutWallet | undefined =
    mobileSource === 'connected' && connection.status === 'connected' && connection.address && connection.network
      ? { address: connection.address, network: connection.network }
      : selectedWallet
        ? { address: selectedWallet.address, network: selectedWallet.network }
        : undefined

  const desktopPurchaseWallet = (values: CheckoutFormValues): CheckoutWallet | undefined => {
    if (values.useAnotherWallet) {
      const address = values.purchaseAddress?.trim()
      if (!address || !values.purchaseNetwork) return undefined
      return { address, network: values.purchaseNetwork }
    }
    if (!selectedWallet) return undefined
    return { address: selectedWallet.address, network: selectedWallet.network }
  }

  const mobileAnother =
    mobileSource === 'connected' && connection.status === 'connected' && Boolean(connection.address)

  const canSubmit = Boolean(
    quoteQuery.data &&
      !submitter.submitting &&
      wallets.length > 0 &&
      (isMobileViewport() ? mobilePurchaseWallet : desktopPurchaseWallet(form.getValues())),
  )

  const handleProviderClick = (provider: WalletProvider) => {
    connection.requestConnect(provider)
    setPromptProvider(provider)
  }

  const confirmProvider = () => {
    connection.approve()
    setMobileSource('connected')
    setPromptProvider(null)
  }

  const cancelProvider = () => {
    connection.cancelRequest()
    setPromptProvider(null)
  }

  const handleSelectWallet = (walletId: string) => {
    setExplicitWalletId(walletId)
    setMobileSource('registered')
    form.setValue('useAnotherWallet', false)
    form.setValue('purchaseAddress', '')
  }

  const handleDesktopSubmit = form.handleSubmit((values) => {
    const wallet = desktopPurchaseWallet(values)
    if (!wallet) return
    void submitter.submit({ values, wallet })
  })

  const handleMobileSubmit = () => {
    if (!mobilePurchaseWallet) return
    void submitter.submit({ wallet: mobilePurchaseWallet })
  }

  const handleRetryPayment = async () => {
    await tracking.reset()
    if (window.matchMedia('(max-width: 1023px)').matches) {
      if (mobilePurchaseWallet) void submitter.submit({ wallet: mobilePurchaseWallet })
      return
    }
    const values = form.getValues()
    const wallet = desktopPurchaseWallet(values)
    if (wallet) void submitter.submit({ values, wallet })
  }

  const scrollToWalletOptions = () => {
    document.getElementById('checkout-wallet-options')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  const quoteError =
    quoteQuery.isError && !quoteQuery.data
      ? ((quoteQuery.error as Partial<ApiError> | null)?.message ??
        'Não foi possível atualizar a cotação.')
      : null

  if (cartQuery.isPending || cartQuery.isScopeLoading || profileQuery.isPending) {
    return (
      <div className="space-y-gutter-xl">
        <Skeleton className="h-4 w-64 rounded-control" />
        <CheckoutSkeleton />
      </div>
    )
  }

  if (cartQuery.isError || !cart) {
    return (
      <ErrorState
        title="Não foi possível carregar o carrinho."
        description={
          (cartQuery.error as Partial<ApiError> | null)?.message ??
          'Verifique sua conexão e tente novamente.'
        }
        onRetry={() => void cartQuery.refetch()}
      />
    )
  }

  if (cart.items.length === 0 && tracking.stage === 'form') {
    return (
      <EmptyState
        title="Seu carrinho está vazio"
        description="Adicione NFTs ao carrinho para finalizar uma compra."
        action={
          <Button asChild>
            <Link to="/" search={{ page: 1 }} hash="catalogo">
              Explorar o mercado
            </Link>
          </Button>
        }
      />
    )
  }

  const renderConfirmation = (mode: 'desktop' | 'mobile') =>
    tracking.stage === 'form' ? null : (
      <CheckoutConfirmation
        variant={tracking.stage}
        order={order}
        message={tracking.verifyError?.message}
        isVerifying={tracking.isVerifying}
        mode={mode}
        onRefresh={tracking.refresh}
        onRetry={handleRetryPayment}
        onRetryPayment={() => void handleRetryPayment()}
      />
    )

  const noWallets = wallets.length === 0

  return (
    <>
      <div className="hidden lg:block">
        <nav aria-label="Trilha de navegação" className="font-mono text-label-lg font-bold">
          <Link to="/" search={{ page: 1 }} className="text-foreground transition-colors hover:text-accent">
            Início
          </Link>
          <span aria-hidden="true" className="text-text-muted"> / </span>
          <Link
            to="/"
            search={{ page: 1 }}
            hash="catalogo"
            className="text-foreground transition-colors hover:text-accent"
          >
            Mercado
          </Link>
          <span aria-hidden="true" className="text-text-muted"> / </span>
          <span className="font-bold text-accent">Pagamento</span>
        </nav>

        <div className="mt-gutter-xl grid grid-cols-[minmax(0,1fr)_var(--spacing-checkout-summary)] items-start gap-gutter-xl">
          <div>
            <CheckoutForm form={form} onSubmit={handleDesktopSubmit} disabled={submitter.submitting} />
          </div>
          <CheckoutSummary
            quote={quoteQuery.data}
            totals={totals}
            lines={lines}
            quoteLoading={quoteQuery.isPending && !quoteQuery.data}
            quoteError={quoteError}
            submitting={submitter.submitting}
            noWallets={noWallets}
            canSubmit={canSubmit}
            wallets={wallets}
            selectedWalletId={selectedWalletId}
            onSelectWallet={handleSelectWallet}
            useAnotherWallet={desktopAnother}
            purchaseAddress={desktopAddress}
            purchaseNetwork={desktopNetwork}
            connection={connection}
            onProviderClick={handleProviderClick}
            confirmation={renderConfirmation('desktop')}
          />
        </div>
        {submitter.submitError ? (
          <p role="alert" className="mt-gutter-md font-mono text-helper text-error">
            {submitter.submitError}
          </p>
        ) : null}
      </div>

      <div className="-mx-page-margin -mt-gutter-xl px-checkout-mobile-x pb-10 pt-checkout-mobile-y lg:hidden">
        <div className="mx-auto flex w-full max-w-mobile flex-col gap-gutter-md">
          <MobileScreenHeader onBack={() => void navigate({ to: '/cart' })} />

          {tracking.stage === 'form' ? (
            <>
              <div className="flex w-full items-center justify-between gap-4">
                <p className="font-mono text-checkout-name font-bold text-foreground">
                  Carteira conectada
                </p>
                <button
                  type="button"
                  onClick={scrollToWalletOptions}
                  className="font-mono text-checkout-meta font-bold text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Trocar carteira
                </button>
              </div>

              <div id="checkout-wallet-options">
                <CheckoutWalletSection
                  mode="mobile"
                  wallets={wallets}
                  selectedWalletId={selectedWalletId}
                  onSelectWallet={handleSelectWallet}
                  useAnotherWallet={mobileAnother}
                  purchaseAddress={connection.status === 'connected' ? connection.address : undefined}
                  purchaseNetwork={connection.status === 'connected' ? connection.network : undefined}
                  connection={connection}
                  onProviderClick={handleProviderClick}
                  disabled={submitter.submitting}
                />
              </div>

              <div className="flex w-full items-center justify-end gap-checkout-total-gap">
                <span className="font-mono text-checkout-name font-bold text-foreground">Total:</span>
                <span className="font-mono text-checkout-total font-bold text-accent">
                  {totals.totalEth ? `${totals.totalEth} ETH` : '—'}
                </span>
              </div>

              {noWallets ? (
                <p role="alert" className="font-mono text-helper text-error">
                  Cadastre uma carteira para finalizar a compra.{' '}
                  <Link to="/wallets" className="underline underline-offset-2">
                    Ir para carteiras
                  </Link>
                </p>
              ) : null}
              {submitter.submitError ? (
                <p role="alert" className="font-mono text-helper text-error">
                  {submitter.submitError}
                </p>
              ) : null}

              <Button
                type="button"
                onClick={handleMobileSubmit}
                disabled={!canSubmit}
                style={{ backgroundImage: 'var(--gradient-checkout-cta)' }}
                className="h-checkout-cta w-full rounded-checkout-cta font-mono text-label-lg font-bold text-primary-foreground hover:bg-none hover:brightness-105 disabled:opacity-60"
              >
                {submitter.submitting ? 'Processando compra...' : 'Confirmar compra'}
              </Button>
            </>
          ) : (
            renderConfirmation('mobile')
          )}
        </div>
      </div>

      <QuoteChallengePrompt
        open={Boolean(submitter.challenge)}
        title="Os valores deste pedido mudaram"
        description={
          submitter.challenge?.changes.length
            ? submitter.challenge.changes
                .map((change) => `${change.label}: ${change.from} → ${change.to}`)
                .join(' · ')
            : 'A cotação foi atualizada.'
        }
        confirmLabel={`Continuar com ${submitter.challenge?.quote.totalEth ?? ''} ETH`}
        busy={submitter.submitting}
        onOpenChange={(open) => {
          if (!open) submitter.cancelQuoteChange()
        }}
        onConfirm={() => void submitter.confirmQuoteChange()}
      />

      <QuoteChallengePrompt
        open={Boolean(promptProvider)}
        title={`Conectar ${promptProvider?.label ?? 'carteira'}?`}
        description="A carteira será usada apenas para pagar este pedido e não será salva no seu perfil."
        confirmLabel="Conectar"
        busy={connection.status === 'connecting'}
        onOpenChange={(open) => {
          if (!open) cancelProvider()
        }}
        onConfirm={confirmProvider}
      />
    </>
  )
}

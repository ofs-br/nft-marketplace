import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import type { Quote } from '@/shared/contracts/quote'
import type { Wallet } from '@/shared/contracts/wallets'
import type { WalletConnectionController } from '../hooks/use-wallet-connection'
import type { CheckoutLine, CheckoutTotals } from '../lib/checkout-lines'
import type { WalletProvider } from '../lib/wallet-providers'
import { CheckoutLineItem } from './checkout-line-item'
import { CheckoutTotalsList } from './checkout-totals'
import { CheckoutWalletSection } from './checkout-wallet-section'

interface CheckoutSummaryProps {
  quote?: Quote | null
  totals: CheckoutTotals
  lines: CheckoutLine[]
  quoteLoading: boolean
  quoteError?: string | null
  submitting: boolean
  noWallets: boolean
  canSubmit: boolean
  wallets: Wallet[]
  selectedWalletId?: string
  onSelectWallet: (walletId: string) => void
  useAnotherWallet: boolean
  purchaseAddress?: string
  purchaseNetwork?: string
  connection: WalletConnectionController
  onProviderClick: (provider: WalletProvider) => void
  confirmation?: ReactNode
}

export function CheckoutSummary({
  quote,
  totals,
  lines,
  quoteLoading,
  quoteError,
  submitting,
  noWallets,
  canSubmit,
  wallets,
  selectedWalletId,
  onSelectWallet,
  useAnotherWallet,
  purchaseAddress,
  purchaseNetwork,
  connection,
  onProviderClick,
  confirmation,
}: CheckoutSummaryProps) {
  const couponCode = quote?.coupon?.code

  return (
    <aside aria-label="Resumo do pedido" className="space-y-3">
      <h2 className="font-mono text-checkout-heading font-bold text-foreground">Seus NFTs</h2>

      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-primary pb-2 font-mono text-checkout-name font-bold text-foreground">
          <span>NFTs</span>
          <span className="font-medium">Subtotal</span>
        </div>
        <ul className="space-y-3" aria-busy={quoteLoading}>
          {lines.map((line) => (
            <CheckoutLineItem key={line.id} line={line} />
          ))}
        </ul>

        <p className="text-center font-mono text-checkout-meta text-foreground">
          {couponCode ? `Cupom ${couponCode} aplicado. ` : 'Tem um código promocional? '}
          <Link
            to="/cart"
            className="underline underline-offset-3 transition-colors duration-state-change hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Aplique aqui
          </Link>
        </p>

        <CheckoutTotalsList totals={totals} loading={quoteLoading && !totals.totalEth} compact />

        {quoteError ? (
          <p role="alert" className="font-mono text-helper text-error">
            {quoteError}{' '}
            <Link to="/cart" className="underline underline-offset-2">
              Revisar carrinho
            </Link>
          </p>
        ) : null}
      </div>

      {confirmation ? (
        <div className="pt-3">{confirmation}</div>
      ) : (
        <div className="space-y-5 pt-3">
          {noWallets ? (
            <p role="alert" className="font-mono text-helper text-error">
              Cadastre uma carteira para finalizar a compra.{' '}
              <Link to="/wallets" className="underline underline-offset-2">
                Ir para carteiras
              </Link>
            </p>
          ) : null}

          <CheckoutWalletSection
            mode="desktop"
            wallets={wallets}
            selectedWalletId={selectedWalletId}
            onSelectWallet={onSelectWallet}
            useAnotherWallet={useAnotherWallet}
            purchaseAddress={purchaseAddress}
            purchaseNetwork={purchaseNetwork}
            connection={connection}
            onProviderClick={onProviderClick}
            disabled={submitting}
          />

          <Button
            type="submit"
            form="checkout-form"
            disabled={!canSubmit || submitting}
            className="h-control-lg w-full rounded-checkout-button bg-primary text-label-lg font-bold text-primary-foreground hover:bg-accent active:bg-accent-active"
          >
            {submitting ? 'Processando compra...' : 'Confirmar compra'}
          </Button>
        </div>
      )}
    </aside>
  )
}

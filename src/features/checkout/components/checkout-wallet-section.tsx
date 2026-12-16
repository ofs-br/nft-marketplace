import type { Wallet, WalletNetwork } from "@/shared/contracts/wallets";
import { cn } from "@/shared/lib/utils";
import {
  truncateAddress,
  walletAccountLabel,
  walletDisplayName,
} from "../lib/checkout-values";
import { walletProviders, type WalletProvider } from "../lib/wallet-providers";
import type { WalletConnectionController } from "../hooks/use-wallet-connection";
import { CheckoutWalletCard, WalletRadioMark } from "./checkout-wallet-card";

export interface CheckoutWalletSectionProps {
  mode: "desktop" | "mobile";
  wallets: Wallet[];
  selectedWalletId?: string;
  onSelectWallet: (walletId: string) => void;
  useAnotherWallet: boolean;
  purchaseAddress?: string;
  purchaseNetwork?: string;
  connection: WalletConnectionController;
  onProviderClick: (provider: WalletProvider) => void;
  disabled?: boolean;
}

function connectedProvider(purchaseAddress?: string, purchaseNetwork?: string) {
  const address = purchaseAddress?.trim();
  if (!address) return undefined;
  return walletProviders.find(
    (provider) =>
      provider.address === address && provider.network === purchaseNetwork,
  );
}

function ProviderMark({ provider }: { provider: WalletProvider }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-checkout-wallet-mark shrink-0 items-center justify-center rounded-full border border-outline bg-surface-raised font-mono text-body-md font-bold text-accent"
    >
      {provider.mark}
    </span>
  );
}

function ProviderRow({
  mode,
  provider,
  selected,
  connecting,
  disabled,
  onClick,
}: {
  mode: "desktop" | "mobile";
  provider: WalletProvider;
  selected: boolean;
  connecting: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  const mobile = mode === "mobile";
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`Conectar ${provider.label}`}
      disabled={disabled || connecting}
      onClick={onClick}
      className={cn(
        "relative flex w-full items-center border text-left transition-colors duration-state-change ease-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60",
        mobile
          ? "h-checkout-provider gap-4 rounded-checkout-provider bg-card px-4 shadow-(--shadow-checkout-provider)"
          : "h-control-lg gap-3 rounded-checkout-field bg-transparent px-3 hover:border-outline-variant",
        selected ? "border-primary" : "border-outline",
      )}
    >
      {mobile ? (
        <ProviderMark provider={provider} />
      ) : (
        <WalletRadioMark selected={selected} />
      )}
      <span
        className={cn(
          "min-w-0 flex-1 font-mono text-foreground",
          mobile ? "text-label-md" : "text-label-lg",
        )}
      >
        {provider.label}
        {connecting ? (
          <span className="ml-2 text-label-md text-accent">conectando...</span>
        ) : null}
      </span>
      {mobile ? <WalletRadioMark selected={selected} /> : null}
    </button>
  );
}

export function CheckoutWalletSection({
  mode,
  wallets,
  selectedWalletId,
  onSelectWallet,
  useAnotherWallet,
  purchaseAddress,
  purchaseNetwork,
  connection,
  onProviderClick,
  disabled,
}: CheckoutWalletSectionProps) {
  const mobile = mode === "mobile";
  const adHocProvider = connectedProvider(purchaseAddress, purchaseNetwork);
  const adHocSelected = useAnotherWallet && Boolean(purchaseAddress?.trim());
  const adHocNetwork = purchaseNetwork as WalletNetwork | undefined;
  const connectingProvider =
    connection.status === "connecting" ? connection.provider : undefined;

  const heading = (
    <h3
      id={`checkout-wallet-title-${mode}`}
      className={cn(
        "w-full font-mono text-checkout-heading font-bold text-foreground",
        mobile ? "text-left" : "text-center",
      )}
    >
      Carteira e rede
    </h3>
  );

  return (
    <section
      aria-labelledby={`checkout-wallet-title-${mode}`}
      className="w-full"
    >
      {mobile ? null : heading}

      <div
        className={cn("w-full", mobile ? "mt-4 space-y-5" : "mt-5 space-y-4")}
      >
        {adHocSelected && adHocNetwork ? (
          <CheckoutWalletCard
            selected
            onSelect={() => undefined}
            name={adHocProvider?.label ?? "Carteira para esta compra"}
            account={truncateAddress(purchaseAddress?.trim() ?? "")}
            network={adHocNetwork}
            providerMark={adHocProvider?.mark}
            disabled={disabled}
          />
        ) : null}

        {wallets.length > 0 ? (
          <div
            role="radiogroup"
            aria-label="Carteiras cadastradas"
            className={cn("space-y-4", mobile ? "space-y-5" : undefined)}
          >
            {wallets.map((wallet) => (
              <CheckoutWalletCard
                key={wallet.id}
                selected={!useAnotherWallet && selectedWalletId === wallet.id}
                onSelect={() => onSelectWallet(wallet.id)}
                name={walletDisplayName(wallet)}
                account={walletAccountLabel(wallet)}
                network={wallet.network}
                disabled={disabled}
              />
            ))}
          </div>
        ) : (
          <p className="font-mono text-body-md text-text-secondary">
            Nenhuma carteira cadastrada.
          </p>
        )}

        {mobile ? heading : null}

        <div className="space-y-4">
          {mobile ? null : (
            <p className="flex w-fit items-center rounded-sm border border-outline-variant bg-surface-dark px-2 py-1 font-mono text-overline font-bold tracking-footer-wallet text-accent">
              METAMASK • WALLETCONNECT • COINBASE
            </p>
          )}
          <div
            className="space-y-4"
            role="group"
            aria-label="Conectar outra carteira"
          >
            {walletProviders.map((provider) => (
              <ProviderRow
                key={provider.id}
                mode={mode}
                provider={provider}
                selected={
                  useAnotherWallet &&
                  purchaseAddress?.trim() === provider.address &&
                  purchaseNetwork === provider.network
                }
                connecting={connectingProvider?.id === provider.id}
                disabled={disabled}
                onClick={() => onProviderClick(provider)}
              />
            ))}
          </div>
        </div>

        {connection.status === "refused" && connection.provider ? (
          <p role="alert" className="font-mono text-helper text-error">
            Conexão com {connection.provider.label} recusada. Escolha outra
            carteira ou tente novamente.
          </p>
        ) : null}
        {connection.status === "connecting" && connection.provider ? (
          <p
            aria-live="polite"
            className="font-mono text-helper text-text-muted"
          >
            Conectando {connection.provider.label}...
          </p>
        ) : null}
      </div>
    </section>
  );
}

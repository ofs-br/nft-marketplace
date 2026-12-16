import type { WalletNetwork } from "@/shared/contracts/wallets";
import { cn } from "@/shared/lib/utils";
import { walletNetworkLabel } from "../lib/checkout-values";

interface CheckoutWalletCardProps {
  selected: boolean;
  onSelect: () => void;
  name: string;
  account: string;
  network: WalletNetwork;
  providerMark?: string;
  disabled?: boolean;
}

export function WalletRadioMark({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex size-checkout-radio shrink-0 items-center justify-center rounded-full border",
        selected ? "border-primary" : "border-outline-variant",
      )}
    >
      {selected ? (
        <span className="size-checkout-radio-dot rounded-full bg-primary" />
      ) : null}
    </span>
  );
}

/**
 * Registered wallet card. Follows the mobile Pencil card language (93px card,
 * 14px radius, shadow) on both breakpoints, per the checkpoint decision.
 */
export function CheckoutWalletCard({
  selected,
  onSelect,
  name,
  account,
  network,
  providerMark,
  disabled,
}: CheckoutWalletCardProps) {
  return (
    <label
      className={cn(
        "relative flex h-checkout-wallet-card w-full cursor-pointer items-center gap-4 rounded-checkout-wallet border bg-card px-5 text-left shadow-(--shadow-checkout-wallet) transition-colors duration-state-change focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary",
        selected ? "border-primary" : "border-transparent",
        disabled ? "pointer-events-none opacity-60" : undefined,
      )}
    >
      <input
        type="radio"
        name="checkout-payment-wallet"
        className="sr-only"
        checked={selected}
        onChange={onSelect}
        disabled={disabled}
      />
      {providerMark ? (
        <span
          aria-hidden="true"
          className="flex size-checkout-wallet-mark shrink-0 items-center justify-center rounded-full border border-outline bg-surface-raised font-mono text-body-md font-bold text-accent"
        >
          {providerMark}
        </span>
      ) : (
        <WalletRadioMark selected={selected} />
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-mono text-checkout-name font-bold text-foreground">
          {name}
        </span>
        <span className="mt-1 block truncate font-mono text-body-md text-text-secondary">
          {account}
        </span>
        <span className="block truncate font-mono text-body-md text-text-secondary">
          {walletNetworkLabel(network)}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="flex shrink-0 flex-col items-center gap-1"
      >
        <span className="size-checkout-menu-dot rounded-full bg-secondary" />
        <span className="size-checkout-menu-dot rounded-full bg-secondary" />
        <span className="size-checkout-menu-dot rounded-full bg-secondary" />
      </span>
    </label>
  );
}

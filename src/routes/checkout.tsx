import { createFileRoute, redirect, useNavigate, Link } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { ArrowDown } from 'lucide-react'

import { requireAuth } from '@/features/auth/session'
import { getSafeInternalRedirect } from '@/shared/lib/guards'
import { useAuthSession } from '@/features/auth/hooks/use-auth-session'
import { useCart } from '@/app/hooks/use-cart'
import { useCartQuote } from '@/app/hooks/use-cart-quote'
import { useWallets } from '@/features/wallets/hooks/use-wallets'
import { createOrder } from '@/shared/api/orders-client'
import type { CreateOrderRequest } from '@/shared/contracts/orders'
import { notify } from '@/shared/lib/notify'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/shared/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'

const checkoutFormSchema = z.object({
  buyerName: z.string().min(1, 'Informe seu nome completo'),
  buyerEmail: z.string().email('Informe um e-mail válido'),
  walletId: z.string().min(1, 'Selecione uma carteira cadastrada'),
})

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>

export const Route = createFileRoute('/checkout')({
  beforeLoad: async ({ context, location }) => {
    const session = await requireAuth(context.queryClient)
    if (!session) {
      throw redirect({
        to: '/login',
        search: { redirect: getSafeInternalRedirect(location.href, '/checkout') },
      })
    }
  },
  component: CheckoutPage,
})

function CheckoutPage() {
  const navigate = useNavigate()
  const { user } = useAuthSession()
  const { data: cart, isLoading: isCartLoading } = useCart()
  const { data: quote, isLoading: isQuoteLoading } = useCartQuote(
    cart?.id,
    cart?.couponCode,
    Boolean(cart?.id),
  )
  const { data: walletsResponse, isLoading: isWalletsLoading } = useWallets()

  const wallets = walletsResponse?.items ?? []
  const userId = user?.id

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      buyerName: user?.name ?? '',
      buyerEmail: user?.email ?? '',
      walletId: '',
    },
  })

  const isSubmitting =
    form.formState.isSubmitting || isCartLoading || isQuoteLoading || isWalletsLoading

  const createOrderMutation = useMutation({
    mutationFn: async (input: CreateOrderRequest) => {
      return createOrder(input)
    },
    onSuccess: (data) => {
      navigate({ to: '/orders/$orderId', params: { orderId: data.id } })
    },
    onError: () => {
      notify.error('Não foi possível finalizar a compra. Tente novamente.')
    },
  })

  const onSubmit = async (values: CheckoutFormValues) => {
    const wallet = wallets.find((w) => w.id === values.walletId)
    if (!wallet || !userId || !cart?.id) return

    const input: CreateOrderRequest = {
      quoteVersion: quote?.version ?? 0,
      cartId: cart.id,
      couponCode: cart?.couponCode ?? undefined,
      wallet: {
        address: wallet.address,
        network: wallet.network,
      },
    }

    await createOrderMutation.mutateAsync(input)
  }

  // Estado de carregamento: esqueleto estável sem CLS
  if (isCartLoading || isQuoteLoading || isWalletsLoading) {
    return (
      <main className="max-w-[var(--container-checkout)] p-[var(--spacing-checkout-page-padding)] bg-background flex flex-col gap-[var(--spacing-checkout-main-gap)] min-h-screen">
        <div className="w-full h-fit shrink-0 flex flex-col gap-[var(--spacing-checkout-page-gap)]">
          <div>
            <Text variant="headline-lg" className="font-bold text-foreground">
              Finalizar compra
            </Text>
          </div>
          <div className="grid gap-gutter-lg">
            <div className="bg-card border border-input rounded-control p-gutter-lg space-y-gutter-sm">
              <Skeleton className="h-6 w-48 rounded-control" />
              <Skeleton className="h-4 w-64 rounded-control" />
              <Skeleton className="h-control w-full rounded-control" />
              <Skeleton className="h-control w-full rounded-control" />
              <Skeleton className="h-8 w-full rounded-control" />
            </div>
            <div className="grid gap-gutter-lg md:grid-cols-2">
              <Skeleton className="h-control w-full rounded-control" />
              <Skeleton className="h-control w-full rounded-control" />
            </div>
            <div className="bg-card border border-input rounded-control p-gutter-lg">
              <Skeleton className="h-control w-full rounded-control" />
            </div>
            <Skeleton className="h-8 w-full md:w-auto rounded-control" />
          </div>
        </div>
      </main>
    )
  }

  // Carrinho vazio: não há o que finalizar
  if (!cart || cart.items.length === 0) {
    return (
      <main className="max-w-[var(--container-checkout)] p-[var(--spacing-checkout-page-padding)] bg-background flex flex-col gap-[var(--spacing-checkout-main-gap)] min-h-screen">
        <div className="w-full h-fit shrink-0 flex flex-col gap-[var(--spacing-checkout-page-gap)]">
          <div>
            <Text variant="headline-lg" className="font-bold text-foreground">
              Finalizar compra
            </Text>
          </div>
          <EmptyState
            title="Seu carrinho está vazio"
            description="Adicione itens ao carrinho antes de finalizar a compra."
          />
        </div>
      </main>
    )
  }

  const handleConfirmPurchase = () => {
    void form.handleSubmit(onSubmit)()
  }

  return (
    <main className="max-w-[var(--container-checkout)] p-[var(--spacing-checkout-page-padding)] bg-background flex flex-col gap-[var(--spacing-checkout-main-gap)] min-h-screen">
      <div className="w-full h-fit shrink-0 flex flex-col gap-[var(--spacing-checkout-page-gap)]">
        <Form {...form}>
          {/* Header Row */}
        <div className="w-full h-fit shrink-0 flex flex-row gap-[var(--spacing-checkout-header-gap)] justify-between items-start">
          <Link to="/" search={{ page: 1 }} className="text-[14px]/[normal] font-mono font-bold tracking-[1.4px] text-foreground">
            KURIO
          </Link>
          <nav className="w-fit shrink-0 h-fit flex flex-row gap-[var(--spacing-checkout-nav-gap)] justify-start items-start">
            <Link
              to="/" search={{ page: 1 }}
              className="text-[16px]/[normal] font-mono font-normal text-foreground"
            >
              Início
            </Link>
            <a
              href="/?page=1#catalogo"
              className="text-[16px]/[normal] font-mono font-bold text-accent border-b-2 border-primary pb-1"
              onClick={(event) => {
                event.preventDefault();
                void navigate({ to: '/', search: { page: 1 } }).then(() => {
                  requestAnimationFrame(() => {
                    const el = document.getElementById('catalogo');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  });
                });
              }}
            >
              Mercado
            </a>
            <Link
              to="/profile"
              className="text-[16px]/[normal] font-mono font-normal text-foreground"
            >
              Criadores
            </Link>
            <Link
              to="/wallets"
              className="text-[16px]/[normal] font-mono font-normal text-foreground"
            >
              Aprenda
            </Link>
          </nav>
          <div className="w-fit shrink-0 h-fit flex flex-row gap-[var(--spacing-checkout-actions-gap)] justify-start items-center">
            <button className="w-[20px] h-[20px] shrink-0" aria-label="Buscar" />
            <div className="w-[31px] h-[24px] shrink-0 relative">
              <button className="w-[24px] h-[24px] absolute left-0 top-0" aria-label="Carrinho" />
              <div className="w-[16px] h-[16px] absolute left-[15px] top-0 bg-primary outline-2 outline-background rounded-full" />
              <div className="absolute left-[20px] top-[1.5px] text-[10px]/[normal] font-mono font-medium text-primary-foreground">6</div>
            </div>
            <Button variant="primary" size="sm" className="w-[100px] h-[35px] flex flex-col gap-[10px] justify-center items-center">
              Entrar
            </Button>
          </div>
        </div>

        {/* Breadcrumb */}
        <Text variant="label-lg" className="font-bold">
          Início / Mercado / Pagamento
        </Text>

        {/* Frame 327 - Two columns */}
        <div className="w-full h-fit shrink-0 flex flex-row gap-[var(--spacing-checkout-columns-gap)]">
          {/* Left column - flex:1: Perfil do colecionador */}
          <div className="flex-1 h-fit shrink-0 flex flex-col gap-[var(--spacing-checkout-field-group-gap)]">
            <Text variant="title-md" className="font-bold">
              Perfil do colecionador
            </Text>

            <div className="w-full h-fit shrink-0 flex flex-col gap-[var(--spacing-checkout-field-inner-gap)]">
              <div className="flex-1 h-fit flex flex-col gap-[var(--spacing-checkout-field-group-gap)]">
                {/* Nome de exibição (buyerName) */}
                <FormField
                  name="buyerName"
                  render={({ field }) => (
                    <FormItem className="space-y-gutter-xs">
                      <div className="w-fit h-fit shrink-0 flex flex-row gap-0 items-center">
                        <FormLabel className="font-normal">Nome de exibição</FormLabel>
                        <span className="text-[22px]/[29px] font-mono text-coral">*</span>
                      </div>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder=""
                          autoComplete="name"
                          className="w-full h-[var(--spacing-checkout-control-height)] border border-input rounded-input bg-transparent px-3 py-1 text-body-sm text-foreground outline-none placeholder:text-secondary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Rede */}
                <FormItem className="space-y-gutter-xs">
                  <div className="w-fit h-fit shrink-0 flex flex-row gap-[4px] items-center">
                    <FormLabel className="font-normal">Rede</FormLabel>
                    <span className="text-[22px]/[29px] font-mono text-coral">*</span>
                  </div>
                  <div className="w-full h-[var(--spacing-checkout-control-height)] flex flex-col gap-[10px] p-[12px_8px_12px_12px] justify-start items-start border border-input rounded-input">
                    <div className="w-fit h-fit shrink-0 flex flex-row gap-[159px] justify-between items-center">
                      <Text variant="body-md" tone="muted">Selecione uma rede</Text>
                      <ArrowDown className="w-[18px] h-[18px] shrink-0" strokeWidth={1.6} />
                    </div>
                  </div>
                </FormItem>

                {/* Endereço da carteira */}
                <FormItem className="space-y-gutter-xs">
                  <div className="w-fit h-fit shrink-0 flex flex-row gap-0 items-center">
                    <FormLabel className="font-normal">Endereço da carteira</FormLabel>
                    <span className="text-[22px]/[29px] font-mono text-coral">*</span>
                  </div>
                  <div className="w-full h-[var(--spacing-checkout-control-height)] shrink-0 flex flex-row gap-[10px] p-[12px_143px_12px_12px] justify-center items-center border border-input rounded-input">
                    <Text variant="body-md" tone="muted">Endereço 0x da carteira</Text>
                  </div>
                </FormItem>

                {/* Tipo de carteira */}
                <FormItem className="space-y-gutter-xs">
                  <div className="w-fit h-fit shrink-0 flex flex-row gap-0 items-center">
                    <FormLabel className="font-normal">Tipo de carteira</FormLabel>
                    <span className="text-[22px]/[29px] font-mono text-coral">*</span>
                  </div>
                  <div className="w-full h-[var(--spacing-checkout-control-height)] flex flex-col gap-[10px] p-[12px_8px_12px_12px] justify-start items-start border border-input rounded-input">
                    <div className="w-fit h-fit shrink-0 flex flex-row gap-[126px] justify-between items-center">
                      <Text variant="body-md" tone="muted">Selecione uma carteira</Text>
                      <ArrowDown className="w-[18px] h-[18px] shrink-0" strokeWidth={1.6} />
                    </div>
                  </div>
                </FormItem>

                {/* E-mail (buyerEmail) */}
                <FormField
                  name="buyerEmail"
                  render={({ field }) => (
                    <FormItem className="space-y-gutter-xs">
                      <div className="w-fit h-fit shrink-0 flex flex-row gap-0 items-center">
                        <FormLabel className="font-normal">E-mail</FormLabel>
                        <span className="text-[22px]/[29px] font-mono text-coral">*</span>
                      </div>
                      <FormControl>
                        <Input
                          {...field}
                          type="email"
                          placeholder=""
                          autoComplete="email"
                          className="w-full h-[var(--spacing-checkout-control-height)] border border-input rounded-input bg-transparent px-3 py-1 text-body-sm text-foreground outline-none placeholder:text-secondary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex-1 h-fit flex flex-col gap-[var(--spacing-checkout-field-group-gap)]">
                {/* Nome de usuário */}
                <FormItem className="space-y-gutter-xs">
                  <div className="w-fit h-fit shrink-0 flex flex-row gap-0 items-center">
                    <FormLabel className="font-normal">Nome de usuário</FormLabel>
                    <span className="text-[22px]/[29px] font-mono text-coral">*</span>
                  </div>
                  <input className="w-full h-[var(--spacing-checkout-control-height)] border border-input rounded-input bg-transparent px-3 py-1 text-body-sm text-foreground outline-none placeholder:text-secondary" />
                </FormItem>

                {/* Nome do perfil */}
                <FormItem className="space-y-gutter-xs">
                  <div className="w-fit h-fit shrink-0 flex flex-row gap-0 items-center">
                    <FormLabel className="font-normal">Nome do perfil</FormLabel>
                    <span className="text-[22px]/[29px] font-mono text-coral">*</span>
                  </div>
                  <input className="w-full h-[var(--spacing-checkout-control-height)] border border-input rounded-input bg-transparent px-3 py-1 text-body-sm text-foreground outline-none placeholder:text-secondary" />
                </FormItem>

                {/* ENS ou carteira secundária (opcional) */}
                <FormItem className="space-y-gutter-xs">
                  <div className="w-full h-[var(--spacing-checkout-control-height)] flex flex-row gap-[10px] p-[12px_24px_12px_12px] justify-center items-center border border-input rounded-input">
                    <Text variant="body-md" tone="muted">ENS ou carteira secundária (opcional)</Text>
                  </div>
                </FormItem>

                {/* Código de indicação */}
                <FormItem className="space-y-gutter-xs">
                  <div className="w-fit h-fit shrink-0 flex flex-row gap-0 items-center">
                    <FormLabel className="font-normal">Código de indicação</FormLabel>
                    <span className="text-[22px]/[29px] font-mono text-coral">*</span>
                  </div>
                  <input className="w-full h-[var(--spacing-checkout-control-height)] border border-input rounded-input bg-transparent px-3 py-1 text-body-sm text-foreground outline-none placeholder:text-secondary" />
                </FormItem>

                {/* Nome ENS */}
                <FormItem className="w-[var(--spacing-checkout-ens-select-width)] h-fit shrink-0 flex flex-col gap-[var(--spacing-checkout-field-group-gap)]">
                  <div className="w-fit h-fit shrink-0 flex flex-row gap-0 items-center">
                    <FormLabel className="font-normal">Nome ENS</FormLabel>
                    <span className="text-[22px]/[29px] font-mono text-coral">*</span>
                  </div>
                  <div className="w-[var(--spacing-checkout-ens-select-width)] h-[var(--spacing-checkout-ens-select-height)] shrink-0 flex flex-col gap-[10px] p-[10px_8px_12px_10px] justify-start items-start border border-input rounded-input">
                    <div className="w-fit h-fit shrink-0 flex flex-row gap-[6px] justify-start items-end">
                      <Text variant="label-md">.eth</Text>
                      <ArrowDown className="w-[18px] h-[18px] shrink-0" strokeWidth={1.6} />
                    </div>
                  </div>
                </FormItem>
              </div>
            </div>

            {/* Usar outra carteira? */}
            <div className="w-fit h-fit shrink-0 flex flex-row gap-[8px] justify-start items-start">
              <div className="w-[15px] h-[15px] shrink-0 border-2 border-primary rounded-full" />
              <Text variant="label-md">Usar outra carteira?</Text>
            </div>

            {/* Observação do colecionador (opcional) */}
            <div className="w-[350px] h-fit shrink-0 flex flex-col gap-[12px] justify-start items-start">
              <Text variant="label-md">Observação do colecionador (opcional)</Text>
              <textarea
                className="w-full h-[var(--spacing-checkout-observacao-height)] shrink-0 border border-input rounded-input bg-transparent px-3 py-1 text-body-sm text-foreground outline-none placeholder:text-secondary"
                placeholder=""
              />
            </div>
          </div>

          {/* Right column - w-405px: Seus NFTs + resumo + carteira + botão */}
          <div className="w-[var(--spacing-checkout-nfts-width)] shrink-0 h-fit flex flex-col gap-[12px] justify-start items-start">
            <Text variant="title-md" className="font-bold">
              Seus NFTs
            </Text>

            <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] justify-start items-start">
              {/* NFTs | Subtotal header */}
              <div className="w-full h-fit shrink-0 flex flex-row gap-[286px] justify-between items-center">
                <Text variant="body-md" className="font-bold">NFTs</Text>
                <Text variant="body-md" className="font-medium">Subtotal</Text>
              </div>
              <svg
                viewBox="0 0 405 1"
                preserveAspectRatio="none"
                className="w-full h-[1px] shrink-0"
              >
                <rect y="-0.15" width="405" height="0.3" fill="#d28a4c" />
              </svg>

              {/* Lista de NFTs do carrinho */}
              <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] justify-start items-start">
                {quote?.items.map((item) => (
                  <div
                    key={item.nftId}
                    className="w-full h-[70px] shrink-0 flex flex-col gap-[10px] p-[0px_16px_0px_4px] justify-start items-start bg-surface-card"
                  >
                    <div className="w-fit h-fit shrink-0 flex flex-row gap-[8px] justify-start items-center">
                      <div
                        className="w-[70px] h-[70px] shrink-0 rounded-md"
                        style={{
                          backgroundImage: `url(/assets/ntfs/NFT Artwork ${String(Math.min(12, Math.max(1, parseInt(item.nftId.replace(/\D/g, '')) || 1))).padStart(2, '0')}.png)`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      />
                      <div className="w-[154px] shrink-0 h-fit flex flex-col gap-[6px] justify-start items-start">
                        <Text variant="body-md" className="font-bold">
                          NFT #{item.nftId.replace(/.*-/, '')}
                        </Text>
                        <Text variant="caption" tone="muted">
                          ID do token: #{item.nftId}
                        </Text>
                      </div>
                      <div className="w-fit shrink-0 h-fit flex flex-row gap-[20px] justify-start items-center">
                        <Text variant="caption" tone="muted" className="text-right">
                          (x {item.quantity})
                        </Text>
                        <Text variant="body-md" className="font-bold text-accent text-right">
                          {item.lineTotalEth} ETH
                        </Text>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Resumo financeiro */}
            <div className="w-full h-fit shrink-0 flex flex-col gap-[12px] justify-start items-center">
              <Text variant="body-md" tone="default" className="text-center">
                Tem um código promocional? Aplique aqui
              </Text>

              <div className="w-full h-fit shrink-0 flex flex-row gap-[150px] justify-between items-center">
                <Text variant="label-md">Subtotal</Text>
                <Text variant="body-md">{quote?.subtotalEth ?? '0'} ETH</Text>
              </div>

              <div className="w-full h-fit shrink-0 flex flex-row gap-[62px] justify-between items-center">
                <Text variant="label-md">Desconto do lançamento</Text>
                <Text variant="label-md">(-) 00.00</Text>
              </div>

              <div className="w-full h-fit shrink-0 flex flex-row gap-[114px] justify-between items-center">
                <Text variant="label-md">Taxa de rede</Text>
                <Text variant="body-md">{quote?.networkFeeEth ?? '0'} ETH</Text>
              </div>

              <Text variant="caption" tone="primary" className="text-center">
                Taxa estimada
              </Text>

              <svg
                viewBox="0 0 405 1"
                preserveAspectRatio="none"
                className="w-full h-[1px] shrink-0"
              >
                <rect y="-0.15" width="405" height="0.3" fill="#d28a4c" />
              </svg>

              <div className="w-[321px] h-fit shrink-0 flex flex-row gap-[163px] justify-between items-center">
                <Text variant="body-md" className="font-bold">Total</Text>
                <Text variant="body-md" className="font-bold text-primary">
                  {quote?.totalEth ?? '0'} ETH
                </Text>
              </div>
            </div>

            {/* Carteira e rede */}
            <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] justify-start items-start">
              <Text variant="title-md" className="font-bold text-center">
                Carteira e rede
              </Text>

              <div className="w-full h-fit shrink-0 flex flex-col gap-[24px] justify-start items-start">
                {/* Supported wallet brands */}
                <div className="w-full h-[var(--spacing-checkout-select-height)] shrink-0 flex flex-col gap-[10px] p-[var(--spacing-checkout-wallet-brands-padding)] justify-start items-start border border-input rounded-input">
                  <div className="w-fit h-fit shrink-0 flex flex-row gap-[10px] justify-start items-center">
                    <div className="w-[16px] h-[16px] shrink-0 border-1.2 border-primary rounded-full" />
                    <div className="w-[224px] h-[26px] shrink-0 flex flex-row gap-[10px] p-[8px_0px_8px_8px] justify-center items-center bg-surface-dark border border-outline-variant rounded-cta">
                      <Text variant="caption" className="font-bold text-accent tracking-[0.1px]">
                        METAMASK • WALLETCONNECT • COINBASE
                      </Text>
                    </div>
                  </div>
                </div>

                {/* MetaMask */}
                <div className="w-full h-[var(--spacing-checkout-select-height)] shrink-0 flex flex-col gap-[10px] p-[var(--spacing-checkout-wallet-metamask-padding)] justify-start items-start border border-input rounded-input">
                  <div className="w-fit h-fit shrink-0 flex flex-row gap-[10px] justify-start items-center">
                    <div className="w-[16px] h-[16px] shrink-0 border-1.2 border-primary rounded-full" />
                    <Text variant="label-md">MetaMask</Text>
                  </div>
                </div>

                {/* Coinbase Wallet (selected) */}
                <div className="w-full h-[var(--spacing-checkout-select-height)] shrink-0 flex flex-col gap-[10px] p-[var(--spacing-checkout-wallet-coinbase-padding)] justify-start items-start border border-primary rounded-input">
                  <div className="w-fit h-fit shrink-0 flex flex-row gap-[12px] justify-start items-center">
                    <div className="w-[39px] h-fit shrink-0 flex flex-row gap-[12px] justify-between items-center relative">
                      <div className="w-[16px] h-[16px] shrink-0 border-1.2 border-primary rounded-full relative" />
                      <div className="w-[10px] h-[10px] absolute left-[3px] top-[3px] bg-primary rounded-full" />
                    </div>
                    <Text variant="label-md">Coinbase Wallet</Text>
                  </div>
                </div>
              </div>

              {/* Seleção de carteira (RHF) */}
              <FormField
                name="walletId"
                render={({ field }) => (
                  <div className="w-full h-fit shrink-0 flex flex-col gap-[var(--spacing-checkout-field-group-gap)]">
                    <div className="w-fit h-fit shrink-0 flex flex-row gap-0 items-center">
                      <FormLabel className="font-normal">Selecione sua carteira cadastrada</FormLabel>
                      <span className="text-[22px]/[29px] font-mono text-coral">*</span>
                    </div>
                    <FormControl>
                      <select
                        {...field}
                        className="w-full h-[var(--spacing-checkout-select-height)] border border-input rounded-input bg-transparent px-3 py-1 text-body-sm text-foreground outline-none placeholder:text-secondary focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50"
                      >
                        <option value="">Escolha uma carteira cadastrada</option>
                        {wallets.map((wallet) => (
                          <option
                            key={wallet.id}
                            value={wallet.id}
                            disabled={isWalletsLoading}
                          >
                            {wallet.label} ({wallet.network}) · {wallet.address}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormDescription>
                      A rede é definida pela carteira escolhida. Verifique o
                      endereço antes de confirmar.
                    </FormDescription>
                    <FormMessage />
                  </div>
                )}
              />

              {/* Botão Confirmar compra */}
              <button
                type="button"
                onClick={handleConfirmPurchase}
                className="w-full h-[var(--spacing-checkout-confirm-button-height)] shrink-0 flex flex-row gap-0 p-[var(--spacing-checkout-wallet-selected-padding)] justify-center items-center bg-primary rounded-checkout-button disabled:opacity-50 disabled:pointer-events-none"
                disabled={isSubmitting || createOrderMutation.isPending || wallets.length === 0}
              >
                <Text variant="body-md" className="flex-1 text-primary-foreground font-bold text-center">
                  {createOrderMutation.isPending ? 'Processando…' : 'Confirmar compra'}
                </Text>
              </button>
            </div>
          </div>
        </div>
        </Form>
      </div>

      {createOrderMutation.isError && (
        <div role="alert" className="rounded-control border border-error bg-error/10 p-gutter-md text-error text-body-sm">
          Não foi possível finalizar a compra. Verifique seus dados e tente
          novamente.
        </div>
      )}
    </main>
  )
}

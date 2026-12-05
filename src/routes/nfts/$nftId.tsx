import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/nfts/$nftId')({
  component: NftDetailPage,
})

function NftDetailPage() {
  const { nftId } = Route.useParams()
  return (
    <section className="space-y-3">
      <h1 className="text-headline-sm font-semibold">NFT Detail</h1>
      <p className="text-muted-foreground">Placeholder for NFT {nftId}. Direct access, 404, editions, quantity, favorites, and purchase flow will be implemented in later phases.</p>
    </section>
  )
}

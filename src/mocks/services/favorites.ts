import type { NftSummary } from '@/shared/contracts/catalog'
import { commit, getDb, nowIso } from '@/mocks/db/store'
import { notFound } from '@/mocks/lib/errors'
import { requireSession } from './auth'
import { requireNft, summarize } from './catalog'

export function listFavorites(request: Request): NftSummary[] {
  const { user } = requireSession(request)
  const db = getDb()
  return Object.values(db.favorites)
    .filter((favorite) => favorite.userId === user.id)
    .map((favorite) => db.nfts[favorite.nftId])
    .filter((nft) => nft !== undefined)
    .map((nft) => summarize(nft))
    .sort((left, right) => left.name.localeCompare(right.name))
}

export function addFavorite(request: Request, nftId: string): void {
  const { user } = requireSession(request)
  const nft = requireNft(nftId)
  const db = getDb()
  const key = `${user.id}:${nft.id}`
  if (!db.favorites[key]) {
    db.favorites[key] = { userId: user.id, nftId: nft.id, createdAt: nowIso() }
    commit()
  }
}

export function removeFavorite(request: Request, nftId: string): void {
  const { user } = requireSession(request)
  const db = getDb()
  if (!db.nfts[nftId]) throw notFound(`NFT ${nftId} was not found`)
  const key = `${user.id}:${nftId}`
  if (db.favorites[key]) {
    delete db.favorites[key]
    commit()
  }
}

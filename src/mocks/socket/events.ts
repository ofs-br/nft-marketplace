import type { NftUpdatedEvent, OrderUpdatedEvent } from '@/shared/contracts/events'
import { commit, getDb, nowIso } from '@/mocks/db/store'
import type { OrderRecord } from '@/mocks/db/types'
import { broadcastRealtimeEvent } from './registry'

function nextVersion(resourceKey: string): number {
  const db = getDb()
  const next = (db.eventVersions[resourceKey] ?? 0) + 1
  db.eventVersions[resourceKey] = next
  return next
}

export function publishNftUpdated(
  nftId: string,
  payload: NftUpdatedEvent['payload'],
  editionId?: string,
): NftUpdatedEvent {
  const version = nextVersion(`nft:${nftId}`)
  const event: NftUpdatedEvent = {
    id: `evt_nft_${nftId}_${version}`,
    type: 'nft.updated',
    version,
    occurredAt: nowIso(),
    resource: { kind: 'nft', nftId, ...(editionId ? { editionId } : {}) },
    payload,
  }
  broadcastRealtimeEvent(event)
  commit()
  return event
}

export function publishOrderUpdated(order: OrderRecord): OrderUpdatedEvent {
  const version = nextVersion(`order:${order.id}`)
  const event: OrderUpdatedEvent = {
    id: `evt_order_${order.id}_${version}`,
    type: 'order.updated',
    version,
    occurredAt: nowIso(),
    resource: { kind: 'order', orderId: order.id, userId: order.userId },
    payload: {
      status: order.status,
      ...(order.txRef ? { txRef: order.txRef } : {}),
    },
  }
  broadcastRealtimeEvent(event)
  commit()
  return event
}

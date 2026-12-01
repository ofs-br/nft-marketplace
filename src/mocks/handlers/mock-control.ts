import { http, HttpResponse } from 'msw'
import { getActiveScenario, getDb, resetMockState, switchScenario } from '@/mocks/db/store'
import { notFound, validationError } from '@/mocks/lib/errors'
import { handleApi } from '@/mocks/lib/responses'
import { parseJsonBody } from '@/mocks/lib/request'
import { getScenarioConfig } from '@/mocks/scenarios'
import {
  nftUpdateRequestSchema,
  orderUpdateRequestSchema,
  resetRequestSchema,
  scenarioRequestSchema,
} from '@/mocks/schemas'
import { expireAllSessions } from '@/mocks/services/auth'
import { requireNft, toDetail } from '@/mocks/services/catalog'
import { applyOrderUpdate, toOrder } from '@/mocks/services/orders'
import { publishNftUpdated } from '@/mocks/socket/events'
import { socketClientCount } from '@/mocks/socket/registry'

function statusPayload() {
  const db = getDb()
  return {
    scenario: getActiveScenario(),
    scenarioConfig: getScenarioConfig(getActiveScenario()),
    schemaVersion: db.schemaVersion,
    seededAt: db.seededAt,
    socketClients: socketClientCount(),
    counts: {
      users: Object.keys(db.users).length,
      nfts: Object.keys(db.nfts).length,
      editions: Object.keys(db.editions).length,
      sessions: Object.keys(db.sessions).length,
      carts: Object.keys(db.carts).length,
      orders: Object.keys(db.orders).length,
      favorites: Object.keys(db.favorites).length,
    },
    eventVersions: { ...db.eventVersions },
  }
}

export const mockControlHandlers = [
  http.get('/api/__mock/status', () => handleApi(() => HttpResponse.json(statusPayload()))),

  http.post('/api/__mock/reset', async ({ request }) => {
    return handleApi(async () => {
      let scenario = getActiveScenario()
      const raw = await request.json().catch(() => ({}))
      const parsed = resetRequestSchema.safeParse(raw)
      if (!parsed.success) {
        throw validationError(
          'Invalid reset payload',
          parsed.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
        )
      }
      if (parsed.data.scenario) scenario = parsed.data.scenario
      resetMockState(scenario)
      return HttpResponse.json(statusPayload())
    })
  }),

  http.post('/api/__mock/scenario', async ({ request }) => {
    return handleApi(async () => {
      const input = await parseJsonBody(request, scenarioRequestSchema)
      switchScenario(input.scenario)
      return HttpResponse.json(statusPayload())
    })
  }),

  http.post('/api/__mock/session/expire', () => {
    return handleApi(() => {
      expireAllSessions()
      return HttpResponse.json({ ok: true })
    })
  }),

  http.post('/api/__mock/events/nft-updated', async ({ request }) => {
    return handleApi(async () => {
      const input = await parseJsonBody(request, nftUpdateRequestSchema)
      const db = getDb()
      const nft = requireNft(input.nftId)
      const editions = Object.values(db.editions).filter((edition) => edition.nftId === nft.id)

      let targetEditions = editions
      if (input.editionId) {
        const edition = db.editions[input.editionId]
        if (!edition || edition.nftId !== nft.id) throw notFound(`Edition ${input.editionId} was not found`)
        targetEditions = [edition]
      }

      for (const edition of targetEditions) {
        if (input.priceEth !== undefined) edition.priceEth = input.priceEth
        if (input.availableQty !== undefined) edition.availableQty = input.availableQty
      }
      if (input.status !== undefined) nft.status = input.status

      const event = publishNftUpdated(
        nft.id,
        {
          ...(input.priceEth !== undefined ? { priceEth: input.priceEth } : {}),
          ...(input.availableQty !== undefined ? { availableQty: input.availableQty } : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
        },
        input.editionId,
      )

      return HttpResponse.json({ event, nft: toDetail(nft) })
    })
  }),

  http.post('/api/__mock/events/order-updated', async ({ request }) => {
    return handleApi(async () => {
      const input = await parseJsonBody(request, orderUpdateRequestSchema)
      const order = applyOrderUpdate(input.orderId, input.status, input.txRef)
      return HttpResponse.json({ order: toOrder(order) })
    })
  }),
]

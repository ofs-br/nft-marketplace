import { http, HttpResponse } from 'msw'
import {
  changePasswordRequestSchema,
  profileSchema,
  updateProfileRequestSchema,
} from '@/shared/contracts/profile'
import {
  createWalletRequestSchema,
  updateWalletRequestSchema,
  walletSchema,
  walletsListResponseSchema,
} from '@/shared/contracts/wallets'
import { applyScenarioNetwork } from '@/mocks/lib/network'
import { parseJsonBody } from '@/mocks/lib/request'
import { handleApi } from '@/mocks/lib/responses'
import { changePassword, getProfile, saveProfile } from '@/mocks/services/profile'
import { createWallet, listWallets, updateWallet } from '@/mocks/services/wallets'

export const profileHandlers = [
  http.get('/api/profile', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() => HttpResponse.json(profileSchema.parse(getProfile(request))))
  }),

  http.patch('/api/profile', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(async () => {
      const input = await parseJsonBody(request, updateProfileRequestSchema)
      return HttpResponse.json(profileSchema.parse(saveProfile(request, input)))
    })
  }),

  http.patch('/api/profile/password', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(async () => {
      const input = await parseJsonBody(request, changePasswordRequestSchema)
      return HttpResponse.json(profileSchema.parse(changePassword(request, input)))
    })
  }),
]

export const walletsHandlers = [
  http.get('/api/wallets', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(() =>
      HttpResponse.json(walletsListResponseSchema.parse({ items: listWallets(request) })),
    )
  }),

  http.post('/api/wallets', async ({ request }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(async () => {
      const input = await parseJsonBody(request, createWalletRequestSchema)
      return HttpResponse.json(walletSchema.parse(createWallet(request, input)), { status: 201 })
    })
  }),

  http.patch('/api/wallets/:walletId', async ({ request, params }) => {
    const injected = await applyScenarioNetwork(request)
    if (injected) return injected
    return handleApi(async () => {
      const input = await parseJsonBody(request, updateWalletRequestSchema)
      return HttpResponse.json(walletSchema.parse(updateWallet(request, String(params.walletId), input)))
    })
  }),
]

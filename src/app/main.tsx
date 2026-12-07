import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/app/globals.css'
import { env } from '@/shared/config/env'

async function enableMocks() {
  if (!env.mswEnabled) return
  const { worker } = await import('@/mocks/browser')
  await worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: { url: '/mockServiceWorker.js' },
  })
}

async function exposeE2EHarness() {
  if (!env.e2eEnabled) return
  const { connectSocket, disconnectSocket } = await import('@/shared/realtime/socket')
  Object.assign(window, { __mockHarness: { connectSocket, disconnectSocket } })
}

/**
 * The app graph must load after MSW is ready: `engine.io-client` captures
 * `globalThis.WebSocket` when its module is evaluated, and MSW patches
 * `WebSocket` only in `worker.start()`. A static import here would make the
 * realtime client bypass the mock and fail the Socket.IO handshake.
 */
async function loadApp() {
  const [{ AppProviders }, { createAppRouter }, { createAppQueryClient }] =
    await Promise.all([
      import('@/app/providers'),
      import('@/app/router'),
      import('@/shared/query/query-client'),
    ])
  const queryClient = createAppQueryClient()
  const router = createAppRouter(queryClient)
  return { AppProviders, router, queryClient }
}

async function bootstrap() {
  await enableMocks()
  await exposeE2EHarness()
  const { AppProviders, router, queryClient } = await loadApp()
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AppProviders router={router} queryClient={queryClient} />
    </StrictMode>,
  )
}

void bootstrap()

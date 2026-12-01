import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/app/globals.css'
import { AppProviders } from '@/app/providers'
import { createAppRouter } from '@/app/router'
import { env } from '@/shared/config/env'
import { createAppQueryClient } from '@/shared/query/query-client'

const queryClient = createAppQueryClient()
const router = createAppRouter(queryClient)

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

async function bootstrap() {
  await enableMocks()
  await exposeE2EHarness()
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AppProviders router={router} queryClient={queryClient} />
    </StrictMode>,
  )
}

void bootstrap()

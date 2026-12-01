import { z } from 'zod'

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().default('/api'),
  VITE_MSW: z.enum(['on', 'off']).default('on'),
  VITE_MOCK_SCENARIO: z.string().default('happy-path'),
  VITE_MOCK_LATENCY: z.string().optional(),
  VITE_SOCKET_PATH: z.string().default('/socket.io'),
  VITE_E2E: z.enum(['on', 'off']).default('off'),
})

const parsed = envSchema.parse(import.meta.env)

export const env = {
  apiBaseUrl: parsed.VITE_API_BASE_URL,
  mswEnabled: parsed.VITE_MSW === 'on',
  mockScenario: parsed.VITE_MOCK_SCENARIO,
  mockLatencyMs: parsed.VITE_MOCK_LATENCY ? Number(parsed.VITE_MOCK_LATENCY) : undefined,
  socketPath: parsed.VITE_SOCKET_PATH,
  e2eEnabled: parsed.VITE_E2E === 'on',
} as const

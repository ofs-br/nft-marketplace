import { quoteRequestSchema, quoteSchema, type QuoteRequest } from '@/shared/contracts/quote'
import { http, parseResponse } from './http'

export async function createQuote(input: QuoteRequest = {}, signal?: AbortSignal) {
  const response = await http.post('/cart/quote', quoteRequestSchema.parse(input), { signal })
  return parseResponse(quoteSchema, response.data)
}

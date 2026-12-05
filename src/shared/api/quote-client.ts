import { quoteRequestSchema, quoteSchema, type QuoteRequest } from '@/shared/contracts/quote'
import { http, parseResponse } from './http'

export async function createQuote(input: QuoteRequest = {}, signal?: AbortSignal) {
  const payload = quoteRequestSchema.parse(input)
  const response = await http.post('/cart/quote', payload, { signal })
  return parseResponse(quoteSchema, response.data)
}

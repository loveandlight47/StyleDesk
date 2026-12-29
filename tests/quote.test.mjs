import test from 'node:test'
import assert from 'node:assert/strict'
import { handleQuote } from '../supabase/functions/_shared/quote.ts'

const quote = {
  cart: [{ serviceId: 's1', staffId: 'e1', quantity: 1 }],
  services: [{ id: 's1', name: 'Haircut', price: 500000, vatBps: 750 }],
  staff: [{ id: 'e1', name: 'Sample employee', title: 'Barber', commissionBps: 3000 }],
  discount: 0, tip: 0, payments: [],
}
test('quote handler calculates totals without recording a sale', async () => {
  const response = await handleQuote(new Request('http://localhost/quote', { method: 'POST', body: JSON.stringify(quote) }))
  assert.equal(response.status, 200)
  const result = await response.json()
  assert.equal(result.total, 537500)
  assert.equal(result.balance, 537500)
  assert.equal(result.lines[0].commission, 150000)
  assert.equal(result.id, undefined)
})
test('quote handler rejects malformed and invalid requests', async () => {
  assert.equal((await handleQuote(new Request('http://localhost/quote'))).status, 405)
  assert.equal((await handleQuote(new Request('http://localhost/quote', { method: 'POST', body: '{' }))).status, 400)
  assert.equal((await handleQuote(new Request('http://localhost/quote', { method: 'POST', body: JSON.stringify({ ...quote, discount: 600000 }) }))).status, 400)
})

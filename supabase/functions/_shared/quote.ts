import { calculateSale, type CartItem, type Service, type Staff, type Payment } from './sales.ts'

type QuoteInput = {
  cart: CartItem[]; services: Service[]; staff: Staff[]
  discount: number; taxBps: number; tip: number; payments: Payment[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
function hasStrings(value: unknown, keys: string[]): value is Record<string, unknown> {
  return isRecord(value) && keys.every(key => typeof value[key] === 'string' && String(value[key]).trim().length > 0)
}
function isQuoteInput(value: unknown): value is QuoteInput {
  if (!isRecord(value)) return false
  return Array.isArray(value.cart) && value.cart.every(v => hasStrings(v, ['serviceId', 'staffId']) && typeof v.quantity === 'number') &&
    Array.isArray(value.services) && value.services.every(v => hasStrings(v, ['id', 'name']) && typeof v.price === 'number' && typeof v.commissionBps === 'number') &&
    Array.isArray(value.staff) && value.staff.every(v => hasStrings(v, ['id', 'name', 'title'])) &&
    Array.isArray(value.payments) && value.payments.every(v => isRecord(v) && ['Cash', 'Transfer', 'Card'].includes(String(v.method)) && typeof v.amount === 'number') &&
    typeof value.discount === 'number' && typeof value.taxBps === 'number' && typeof value.tip === 'number'
}

// Stateless quote preview. This does not record a sale or look up catalogue prices.
export async function handleQuote(request: Request): Promise<Response> {
  if (request.method !== 'POST') return Response.json({ error: 'Use POST.' }, { status: 405 })
  let body: unknown
  try { body = await request.json() } catch { return Response.json({ error: 'Invalid JSON.' }, { status: 400 }) }
  if (!isQuoteInput(body)) return Response.json({ error: 'Invalid quote input.' }, { status: 400 })
  try {
    const result = calculateSale({ ...body, id: 'QUOTE', date: new Date().toISOString() })
    const { lines, gross, discount, tax, tip, total, paid, balance } = result
    return Response.json({ lines, gross, discount, tax, tip, total, paid, balance })
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Invalid quote.' }, { status: 400 })
  }
}

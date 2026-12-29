export type Service = { id: string; name: string; price: number; commissionBps: number }
export type Staff = { id: string; name: string; title: string }
export type CartItem = { serviceId: string; staffId: string; quantity: number }
export type PaymentMethod = 'Cash' | 'Transfer' | 'Card'
export type Payment = { method: PaymentMethod; amount: number }
export type SaleLine = CartItem & {
  serviceName: string; staffName: string; unitPrice: number
  net: number; commissionBps: number; commission: number
}
export type Sale = {
  id: string; date: string; branchId: string; lines: SaleLine[]; gross: number; discount: number
  tax: number; tip: number; total: number; paid: number; balance: number
  payments: Payment[]
}
export type Refund = {
  saleId: string; date: string; paid: number; net: number; tax: number
  tip: number; balance: number; commission: number
}
export type CommissionPayment = { id: string; staffId: string; amount: number; date: string }

export function commissionBalance(staffId: string, sales: Sale[], refunds: Refund[], payments: CommissionPayment[]) {
  const refundedIds = new Set(refunds.map(r => r.saleId))
  const accrued = sales.flatMap(s => s.lines).filter(l => l.staffId === staffId).reduce((n, l) => n + l.commission, 0)
  const reversed = sales.filter(s => refundedIds.has(s.id)).flatMap(s => s.lines)
    .filter(l => l.staffId === staffId).reduce((n, l) => n + l.commission, 0)
  const paid = payments.filter(p => p.staffId === staffId).reduce((n, p) => n + p.amount, 0)
  return { accrued, reversed, paid, balance: accrued - reversed - paid }
}

function nonnegativeInteger(value: number, label: string) {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error(`Invalid ${label}`)
  return value
}

export function parseMoney(value: string): number {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) throw new Error('Enter a valid amount with up to two decimal places.')
  const [whole, fraction = ''] = value.trim().split('.')
  return nonnegativeInteger(Number(whole) * 100 + Number(fraction.padEnd(2, '0')), 'amount')
}

export function formatMoney(minor: number, currency = 'NGN'): string {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency }).format(minor / 100)
}

// Demo calculation. Production sales require a trusted backend implementation.
export function calculateSale(input: {
  cart: CartItem[]; services: Service[]; staff: Staff[]; discount: number
  taxBps: number; tip: number; payments: Payment[]; id: string; date: string; branchId?: string
}): Sale {
  const { cart, services, staff, discount, taxBps, tip, payments, id, date } = input
  if (!cart.length) throw new Error('Add at least one service.')
  nonnegativeInteger(discount, 'discount')
  nonnegativeInteger(tip, 'tip')
  if (nonnegativeInteger(taxBps, 'tax rate') > 10000) throw new Error('Tax rate cannot exceed 100%.')
  const items = cart.map(item => {
    const service = services.find(s => s.id === item.serviceId)
    const employee = staff.find(s => s.id === item.staffId)
    if (!service || !employee) throw new Error('Choose an existing service and staff member.')
    if (nonnegativeInteger(item.quantity, 'quantity') < 1) throw new Error('Quantity must be at least one.')
    nonnegativeInteger(service.price, 'price')
    if (nonnegativeInteger(service.commissionBps, 'commission rate') > 10000) throw new Error('Commission rate cannot exceed 100%.')
    const gross = nonnegativeInteger(service.price * item.quantity, 'line total')
    return { ...item, service, employee, gross }
  })
  const gross = nonnegativeInteger(items.reduce((sum, item) => sum + item.gross, 0), 'gross')
  if (discount > gross) throw new Error('Discount exceeds gross sales.')
  let cumulative = 0
  let allocated = 0
  const lines = items.map(({ service, employee, gross: lineGross, ...item }) => {
    cumulative += lineGross
    const nextAllocated = gross ? Math.round(discount * (cumulative / gross)) : 0
    const net = lineGross - (nextAllocated - allocated)
    allocated = nextAllocated
    return { ...item, serviceName: service.name, staffName: employee.name, unitPrice: service.price,
      net, commissionBps: service.commissionBps, commission: Math.round(net * service.commissionBps / 10000) }
  })
  const tax = nonnegativeInteger(Math.round((gross - discount) * taxBps / 10000), 'tax')
  const total = nonnegativeInteger(gross - discount + tax + tip, 'total')
  const paid = nonnegativeInteger(payments.reduce((sum, p) => sum + nonnegativeInteger(p.amount, 'payment'), 0), 'paid')
  if (paid > total) throw new Error('Payments exceed the total.')
  return { id, date, branchId: input.branchId ?? 'b1', lines, gross, discount, tax, tip, total, paid, balance: total - paid, payments: payments.map(p => ({ ...p })) }
}

export const sampleServices: Service[] = [
  { id: 'haircut', name: 'Haircut', price: 500000, commissionBps: 3000 },
  { id: 'braids', name: 'Braiding', price: 1800000, commissionBps: 3500 },
  { id: 'manicure', name: 'Manicure', price: 450000, commissionBps: 2500 },
]
export const sampleStaff: Staff[] = [
  { id: 'amara', name: 'Amara Okafor', title: 'Hair stylist' },
  { id: 'tobi', name: 'Tobi Bello', title: 'Barber' },
  { id: 'zainab', name: 'Zainab Musa', title: 'Nail technician' },
]

import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateSale, parseMoney, sampleServices, sampleStaff } from '../src/features/operations/domain.ts'

const base = {
  cart: [{ serviceId: 'haircut', staffId: 'tobi', quantity: 2 }],
  services: sampleServices.map(s => ({ ...s, vatBps: 0 })), staff: sampleStaff,
  discount: 0, tip: 0, payments: [],
  id: 'DEMO-001', date: '2026-12-28T12:00:00Z',
}

test('money input converts to integer minor units', () => {
  assert.equal(parseMoney('15500.25'), 1550025)
  assert.equal(parseMoney('1.5'), 150)
  for (const invalid of ['-2', '1.234', 'abc', '']) assert.throws(() => parseMoney(invalid))
})

test('discount, tax, tip, split payments and commission reconcile', () => {
  const sale = calculateSale({ ...base, services: sampleServices.map(s => ({ ...s, vatBps: 750 })), discount: 100000, tip: 50000,
    payments: [{ method: 'Cash', amount: 500000 }, { method: 'Transfer', amount: 500000 }, { method: 'Card', amount: 17500 }] })
  assert.equal(sale.gross, 1000000)
  assert.equal(sale.tax, 67500)
  assert.equal(sale.total, 1017500)
  assert.equal(sale.paid, 1017500)
  assert.equal(sale.balance, 0)
  assert.equal(sale.lines[0].commission, 270000)
})

test('partial payments retain balance and historical rates', () => {
  const sale = calculateSale({ ...base, payments: [{ method: 'Cash', amount: 200000 }] })
  assert.equal(sale.balance, 800000)
  assert.equal(sale.lines[0].commissionBps, 3000)
  assert.throws(() => calculateSale({ ...base, discount: 1000001 }))
  assert.throws(() => calculateSale({ ...base, payments: [{ method: 'Cash', amount: 1000001 }] }))
})

test('discount allocation reconciles across multiple lines', () => {
  const sale = calculateSale({ ...base, cart: [...base.cart, { serviceId: 'manicure', staffId: 'zainab', quantity: 1 }], discount: 101 })
  assert.equal(sale.lines.reduce((n, l) => n + l.net, 0), sale.gross - sale.discount)
})

test('VAT follows each service and commission follows the assigned employee', () => {
  const services = sampleServices.map(s => ({ ...s, vatBps: s.id === 'haircut' ? 750 : 1000 }))
  const sale = calculateSale({ ...base, services, cart: [
    { serviceId: 'haircut', staffId: 'zainab', quantity: 1 },
    { serviceId: 'manicure', staffId: 'tobi', quantity: 1 },
  ] })
  assert.equal(sale.lines[0].vat, 37500)
  assert.equal(sale.lines[0].commission, 125000)
  assert.equal(sale.lines[1].vat, 45000)
  assert.equal(sale.lines[1].commission, 135000)
  assert.equal(sale.tax, 82500)
})

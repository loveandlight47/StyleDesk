import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateSale, commissionBalance, sampleServices, sampleStaff } from '../src/features/operations/domain.ts'

const sale = calculateSale({
  cart: [{ serviceId: 'haircut', staffId: 'tobi', quantity: 1 }],
  services: sampleServices, staff: sampleStaff, discount: 0, taxBps: 0, tip: 0,
  payments: [{ method: 'Cash', amount: 500000 }], id: 'DEMO-1', date: '2026-12-28T12:00:00Z',
})
test('commission balance accounts for partial payments', () => {
  const result = commissionBalance('tobi', [sale], [], [{ id: 'p1', staffId: 'tobi', amount: 50000, date: sale.date }])
  assert.deepEqual(result, { accrued: 150000, reversed: 0, paid: 50000, balance: 100000 })
})
test('a refund reverses earned commission without erasing a payment', () => {
  const refund = { saleId: sale.id, date: sale.date, paid: sale.paid, net: sale.gross, tax: 0, tip: 0, balance: 0, commission: 150000 }
  const result = commissionBalance('tobi', [sale], [refund], [{ id: 'p1', staffId: 'tobi', amount: 50000, date: sale.date }])
  assert.deepEqual(result, { accrued: 150000, reversed: 150000, paid: 50000, balance: -50000 })
})

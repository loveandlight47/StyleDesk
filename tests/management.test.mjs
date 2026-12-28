import test from 'node:test'
import assert from 'node:assert/strict'
import { appointmentOverlaps, localDate } from '../src/features/management/model.ts'

const booking = { id: 'a1', customerId: 'c1', serviceId: 's1', staffId: 'e1', date: '2026-12-28', time: '10:00', duration: 60, status: 'Confirmed' }
test('bookings detect overlapping times for the same employee', () => {
  assert.equal(appointmentOverlaps([booking], { ...booking, time: '10:30' }), true)
  assert.equal(appointmentOverlaps([booking], { ...booking, time: '11:00' }), false)
  assert.equal(appointmentOverlaps([booking], { ...booking, staffId: 'e2' }), false)
  assert.equal(appointmentOverlaps([{ ...booking, status: 'Cancelled' }], booking), false)
})
test('local dates use a padded calendar format', () => {
  assert.equal(localDate(new Date(2026, 0, 4, 12)), '2026-01-04')
})

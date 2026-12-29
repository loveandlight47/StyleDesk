import test from 'node:test'
import assert from 'node:assert/strict'
import { pageRange } from '../src/lib/pagination.ts'

test('pagination handles empty and partial pages', () => {
  assert.deepEqual(pageRange(0, 1, 10), { page: 1, pageCount: 1, start: 0, end: 0 })
  assert.deepEqual(pageRange(23, 3, 10), { page: 3, pageCount: 3, start: 20, end: 23 })
})
test('pagination clamps pages after a list shrinks', () => {
  assert.deepEqual(pageRange(4, 8, 10), { page: 1, pageCount: 1, start: 0, end: 4 })
  assert.equal(pageRange(12, -2, 10).page, 1)
  assert.throws(() => pageRange(12, 1, 0))
})

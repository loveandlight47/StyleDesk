import test from 'node:test'
import assert from 'node:assert/strict'
import { navigation } from '../src/app/navigation.ts'

test('workspace navigation has unique page identifiers', () => {
  const ids = navigation.map(item => item.id)
  assert.equal(new Set(ids).size, ids.length)
})

test('dashboard is the first workspace page', () => {
  assert.equal(navigation[0].id, 'dashboard')
})

test('every workspace page has a label and icon', () => {
  for (const item of navigation) {
    assert.ok(item.label.length > 0)
    assert.ok(item.icon.length > 0)
  }
})

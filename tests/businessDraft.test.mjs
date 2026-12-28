import test from 'node:test'
import assert from 'node:assert/strict'
import { initialBusinessDraft, draftIsComplete } from '../src/features/onboarding/businessDraft.ts'

test('initial draft uses Nigerian market defaults and requires details', () => {
  assert.equal(initialBusinessDraft.currency, 'NGN')
  assert.equal(initialBusinessDraft.timeZone, 'Africa/Lagos')
  assert.equal(draftIsComplete(initialBusinessDraft), false)
})

test('completed business details can be reviewed', () => {
  const draft = { ...initialBusinessDraft, businessName: 'Example Salon', category: 'Unisex salon', address: 'Main Street' }
  assert.equal(draftIsComplete(draft), true)
  assert.equal(draftIsComplete({ ...draft, businessName: '   ' }), false)
})

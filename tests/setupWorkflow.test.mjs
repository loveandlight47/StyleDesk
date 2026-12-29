import test from 'node:test'
import assert from 'node:assert/strict'
import { createMemorySetupRepository, trialWindow } from '../src/features/onboarding/setupRepository.ts'
import { initialBusinessDraft, validateBusinessDraft } from '../src/features/onboarding/businessDraft.ts'

test('setup repository publishes updated snapshots and unsubscribes', () => {
  const repository = createMemorySetupRepository()
  let notifications = 0
  const unsubscribe = repository.subscribe(() => notifications++)
  const previous = repository.getSnapshot()
  repository.update(s => ({ ...s, draft: { ...s.draft, businessName: 'Sample Salon' } }))
  assert.equal(repository.getSnapshot().draft.businessName, 'Sample Salon')
  assert.equal(previous.draft.businessName, '')
  assert.equal(notifications, 1)
  unsubscribe()
  repository.update(s => ({ ...s, taxBps: 750 }))
  assert.equal(notifications, 1)
})
test('business details require a currency code and valid time zone', () => {
  const draft = { ...initialBusinessDraft, businessName: 'Sample Salon', category: 'Spa', address: 'Main Street' }
  assert.equal(validateBusinessDraft(draft), null)
  assert.ok(validateBusinessDraft({ ...draft, currency: 'N' }))
  assert.ok(validateBusinessDraft({ ...draft, timeZone: 'Invalid/Zone' }))
})
test('trial preview lasts 30 days and expires at its end', () => {
  const start = '2026-01-01T12:00:00.000Z'
  assert.deepEqual(trialWindow(start, start), { endsAt: '2026-01-31T12:00:00.000Z', daysRemaining: 30, expired: false })
  assert.equal(trialWindow(start, '2026-01-31T12:00:00.000Z').expired, true)
  assert.equal(trialWindow(start, '2026-02-01T12:00:00.000Z').daysRemaining, 0)
  assert.throws(() => trialWindow('invalid', start))
})

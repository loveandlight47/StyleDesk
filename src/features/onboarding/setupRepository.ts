import { initialBusinessDraft, type BusinessDraft } from './businessDraft.ts'
import type { PaymentMethod } from '../../../supabase/functions/_shared/sales.ts'

export type SetupSnapshot = {
  draft: BusinessDraft
  reviewed: boolean
  paymentMethods: PaymentMethod[]
  taxBps: number | null
  trialPreviewStartedAt: string | null
}

// A synchronous snapshot interface for the UI. A future persistence adapter
// can hydrate and publish snapshots without changing the components.
export interface SetupRepository {
  getSnapshot: () => SetupSnapshot
  subscribe: (listener: () => void) => () => void
  update: (change: (current: SetupSnapshot) => SetupSnapshot) => void
}

export function createMemorySetupRepository(): SetupRepository {
  let snapshot: SetupSnapshot = {
    draft: { ...initialBusinessDraft }, reviewed: false, paymentMethods: [],
    taxBps: null, trialPreviewStartedAt: null,
  }
  const listeners = new Set<() => void>()
  return {
    getSnapshot: () => snapshot,
    subscribe: listener => { listeners.add(listener); return () => { listeners.delete(listener) } },
    update: change => {
      snapshot = change(snapshot)
      listeners.forEach(listener => listener())
    },
  }
}

export function trialWindow(start: string, now: string) {
  const started = Date.parse(start)
  const current = Date.parse(now)
  if (!Number.isFinite(started) || !Number.isFinite(current)) throw new Error('Invalid trial date.')
  const ends = started + 30 * 24 * 60 * 60 * 1000
  return {
    endsAt: new Date(ends).toISOString(),
    daysRemaining: Math.max(0, Math.ceil((ends - Math.max(started, current)) / (24 * 60 * 60 * 1000))),
    expired: current >= ends,
  }
}

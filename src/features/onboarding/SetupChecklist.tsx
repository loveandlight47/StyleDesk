import { useState } from 'react'
import { parseMoney, type PaymentMethod } from '../../../supabase/functions/_shared/sales'
import type { SetupRepository, SetupSnapshot } from './setupRepository'
import { trialWindow } from './setupRepository'
import type { DemoWorkspace } from '../operations/useDemoWorkspace'
import type { PageId } from '../../app/navigation'

const methods: PaymentMethod[] = ['Cash', 'Transfer', 'Card']

export function SetupChecklist({ snapshot, repository, workspace, navigate }: {
  snapshot: SetupSnapshot; repository: SetupRepository; workspace: DemoWorkspace
  navigate: (page: PageId) => void
}) {
  const [tax, setTax] = useState(snapshot.taxBps === null ? '' : String(snapshot.taxBps / 100))
  const [error, setError] = useState('')
  const steps = [
    { label: 'Review business details', done: snapshot.reviewed, page: 'onboarding' },
    { label: 'Add services', done: workspace.services.length > 0, page: 'services' },
    { label: 'Add staff', done: workspace.staff.length > 0, page: 'staff' },
    { label: 'Configure employee commissions', done: workspace.staff.length > 0 && workspace.staff.every(s => Number.isInteger(s.commissionBps) && s.commissionBps >= 0), page: 'staff' },
    { label: 'Choose payment methods', done: snapshot.paymentMethods.length > 0 },
    { label: 'Configure service VAT', done: workspace.services.length > 0 && workspace.services.every(s => Number.isInteger(s.vatBps) && s.vatBps >= 0), page: 'services' },
  ]
  const completed = steps.filter(s => s.done).length
  const trial = snapshot.trialPreviewStartedAt ? trialWindow(snapshot.trialPreviewStartedAt, new Date().toISOString()) : null
  function saveTax() {
    try {
      const taxBps = parseMoney(tax)
      if (taxBps > 10000) throw new Error('Tax rate cannot exceed 100%.')
      repository.update(s => ({ ...s, taxBps }))
      setError('')
    } catch (e) { setError(e instanceof Error ? e.message : 'Enter a valid tax rate.') }
  }
  function toggleMethod(method: PaymentMethod) {
    repository.update(s => ({ ...s, paymentMethods: s.paymentMethods.includes(method)
      ? s.paymentMethods.filter(m => m !== method) : [...s.paymentMethods, method] }))
  }
  return <section className="setup-panel">
    <div className="section-heading"><h2>Setup checklist</h2><span>{completed} of {steps.length} complete</span></div>
    {steps.map(step => <div className="record-row" key={step.label}>
      <strong>{step.label}</strong><span>{step.done ? 'Complete' : 'Pending'}</span>
      {step.page && <button className="text-button" onClick={() => navigate(step.page as PageId)}>Open</button>}
    </div>)}
    <h3 className="subheading">Payment methods</h3>
    <div className="button-row">{methods.map(method => <label className="method-choice" key={method}>
      <input type="checkbox" checked={snapshot.paymentMethods.includes(method)} onChange={() => toggleMethod(method)} /> {method}
    </label>)}</div>
    <div className="form-grid"><label>Default VAT (%)<input value={tax} onChange={e => setTax(e.target.value)} placeholder="Enter rate" /></label></div>
    <button className="secondary-button" onClick={saveTax}>Save default VAT</button>
    <p className="preview-note">New services inherit this default. Each service’s VAT can be edited in Services.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    <h3 className="subheading">30-day trial preview</h3>
    {trial ? <p className="preview-note">{trial.daysRemaining} days remaining · Ends {new Date(trial.endsAt).toLocaleDateString()}</p>
      : <button className="secondary-button" disabled={completed !== steps.length} onClick={() => repository.update(s => ({ ...s, trialPreviewStartedAt: new Date().toISOString() }))}>Simulate trial</button>}
    <p className="preview-note">This checklist and trial are demonstrations. No account is created.</p>
  </section>
}

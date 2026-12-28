import { useState } from 'react'
import { formatMoney } from '../operations/domain'

const plans = [
  { name: 'Starter', monthly: 500000 },
  { name: 'Professional', monthly: 1000000 },
  { name: 'Business', monthly: 2000000 },
]

export function BillingPreview() {
  const [selected, setSelected] = useState('')
  return <>
    <div className="eyebrow">DEMO WORKSPACE</div><h1>Billing</h1>
    <p className="intro">Explore the proposed commercial plans.</p>
    <section className="setup-panel">
      <h2>30-day trial</h2>
      <p className="preview-note">A new business is planned to receive a 30-day trial after registration. No live trial is active in this demo.</p>
    </section>
    <section className="setup-panel">
      <h2>Subscription plans</h2>
      <p className="preview-note">Indicative monthly prices for market testing.</p>
      {plans.map(plan => <div className="record-row" key={plan.name}>
        <strong>{plan.name}</strong><span>{formatMoney(plan.monthly)} / month</span>
        <button className="text-button" onClick={() => setSelected(plan.name)}>{selected === plan.name ? 'Selected for preview' : 'Preview plan'}</button>
      </div>)}
      {selected && <p className="success-message" role="status">{selected} selected for this preview. No subscription or payment was created.</p>}
    </section>
    <section className="setup-panel"><h2>One-time licences</h2>
      <p className="preview-note">Licence scope, branches, users, validity, hosting, support and update entitlement will be defined per agreement.</p>
    </section>
  </>
}

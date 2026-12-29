import { useState, type FormEvent } from 'react'
import { commissionBalance, formatMoney, parseMoney } from './domain'
import type { DemoWorkspace } from './useDemoWorkspace'
import { PaginatedList } from '../../components/PaginatedList'

export function Commissions({ workspace }: { workspace: DemoWorkspace }) {
  const [staffId, setStaffId] = useState(workspace.staff[0]?.id ?? '')
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const balance = commissionBalance(staffId, workspace.sales, workspace.refunds, workspace.commissionPayments)
  function record(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      workspace.payCommission(staffId, parseMoney(amount))
      setAmount(''); setError(''); setMessage('Demo commission payment recorded.')
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to record payment.'); setMessage('') }
  }
  return <>
    <div className="eyebrow">DEMO WORKSPACE</div><h1>Commissions</h1>
    <p className="intro">Track earned commissions, reversals and recorded payments.</p>
    <section className="setup-panel"><h2>Employee balances</h2>
      <PaginatedList label="Employee balances">{workspace.staff.map(person => {
        const b = commissionBalance(person.id, workspace.sales, workspace.refunds, workspace.commissionPayments)
        return <div className="record-row" key={person.id}><strong>{person.name}</strong>
          <span>Earned {formatMoney(b.accrued)} · Reversed {formatMoney(b.reversed)} · Paid {formatMoney(b.paid)}</span>
          <strong>Balance {formatMoney(b.balance)}</strong>
        </div>
      })}</PaginatedList>
    </section>
    <section className="setup-panel"><h2>Record commission payment</h2>
      <form onSubmit={record}>
        <div className="form-grid">
          <label>Employee<select value={staffId} onChange={e => { setStaffId(e.target.value); setMessage(''); setError('') }}>
            {workspace.staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select></label>
          <label>Amount (NGN)<input required value={amount} onChange={e => setAmount(e.target.value)} /></label>
        </div>
        <p className="preview-note">Outstanding balance {formatMoney(balance.balance)}</p>
        <div className="button-row">
          <button type="button" className="secondary-button" disabled={balance.balance <= 0} onClick={() => setAmount((balance.balance / 100).toFixed(2))}>Fill balance</button>
          <button className="primary-button" disabled={balance.balance <= 0}>Record demo payment</button>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="success-message" role="status">{message}</p>}
      </form>
    </section>
    <section className="setup-panel"><h2>Payment history</h2>
      {!workspace.commissionPayments.length && <p className="preview-note">No commission payments recorded.</p>}
      <PaginatedList label="Commission payments">{workspace.commissionPayments.map(p => <div className="record-row" key={p.id}>
        <strong>{workspace.staff.find(s => s.id === p.staffId)?.name}</strong>
        <span>{new Date(p.date).toLocaleDateString()} · {formatMoney(p.amount)}</span>
      </div>)}</PaginatedList>
    </section>
    <p className="preview-note">These entries do not transfer money. Refunds after payment can produce a negative balance.</p>
  </>
}

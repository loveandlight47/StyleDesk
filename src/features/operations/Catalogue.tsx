import { useState, type FormEvent } from 'react'
import { formatMoney, parseMoney } from './domain'
import type { DemoWorkspace } from './useDemoWorkspace'
import { PaginatedList } from '../../components/PaginatedList'

export function Catalogue({ workspace, kind }: { workspace: DemoWorkspace; kind: 'services' | 'staff' }) {
  const [name, setName] = useState('')
  const [detail, setDetail] = useState('')
  const [rate, setRate] = useState('0')
  const [editing, setEditing] = useState('')
  const [error, setError] = useState('')
  const isService = kind === 'services'
  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      if (!name.trim() || !detail.trim()) throw new Error('Complete the required fields.')
      if (isService) {
        const price = parseMoney(detail)
        const commissionBps = parseMoney(rate)
        if (commissionBps > 10000) throw new Error('Commission must be between 0 and 100%.')
        const service = { name: name.trim(), price, commissionBps }
        if (editing) workspace.updateService(editing, service)
        else workspace.addService(service)
      } else {
        const employee = { name: name.trim(), title: detail.trim() }
        if (editing) workspace.updateStaff(editing, employee)
        else workspace.addStaff(employee)
      }
      setName(''); setDetail(''); setRate('0'); setError(''); setEditing('')
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to add entry.') }
  }
  return <>
    <div className="eyebrow">DEMO WORKSPACE</div>
    <h1>{isService ? 'Services' : 'Staff'}</h1>
    <p className="intro">{isService ? 'Manage the sample service catalogue and commission rates.' : 'Manage sample employee profiles.'}</p>
    <section className="setup-panel">
      <h2>{isService ? 'Service catalogue' : 'Employee profiles'}</h2>
      <div className="record-list">
        <PaginatedList label={isService ? 'Services' : 'Staff'}>
        {isService ? workspace.services.map(s => <div className="record-row" key={s.id}><strong>{s.name}</strong><span>{formatMoney(s.price)} · {s.commissionBps / 100}% commission</span>
          <button className="text-button" onClick={() => { setEditing(s.id); setName(s.name); setDetail((s.price / 100).toFixed(2)); setRate(String(s.commissionBps / 100)); setError('') }}>Edit</button></div>)
          : workspace.staff.map(s => <div className="record-row" key={s.id}><strong>{s.name}</strong><span>{s.title}</span>
            <button className="text-button" onClick={() => { setEditing(s.id); setName(s.name); setDetail(s.title); setError('') }}>Edit</button></div>)}
        </PaginatedList>
      </div>
    </section>
    <section className="setup-panel">
      <h2>{editing ? (isService ? 'Edit service' : 'Edit employee') : (isService ? 'Add service' : 'Add employee')}</h2>
      <form onSubmit={add}>
        <div className="form-grid">
          <label>Name<input required value={name} onChange={e => setName(e.target.value)} /></label>
          <label>{isService ? 'Price (NGN)' : 'Job title'}<input required value={detail} onChange={e => setDetail(e.target.value)} /></label>
          {isService && <label>Commission (%)<input required value={rate} onChange={e => setRate(e.target.value)} /></label>}
        </div>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="button-row"><button className="primary-button">{editing ? 'Save changes' : `Add ${isService ? 'service' : 'employee'}`}</button>
          {editing && <button type="button" className="secondary-button" onClick={() => { setEditing(''); setName(''); setDetail(''); setRate('0'); setError('') }}>Cancel</button>}
        </div>
      </form>
    </section>
    <p className="preview-note">Demo changes are cleared when the page refreshes.</p>
  </>
}

import { useState, type FormEvent } from 'react'
import { formatMoney, parseMoney } from './domain'
import type { DemoWorkspace } from './useDemoWorkspace'
import { PaginatedList } from '../../components/PaginatedList'

export function Catalogue({ workspace, kind, defaultVatBps }: { workspace: DemoWorkspace; kind: 'services' | 'staff'; defaultVatBps: number | null }) {
  const [name, setName] = useState('')
  const [detail, setDetail] = useState('')
  const initialRate = kind === 'services' ? (defaultVatBps === null ? '' : String(defaultVatBps / 100)) : '0'
  const [rate, setRate] = useState(initialRate)
  const [editing, setEditing] = useState('')
  const [error, setError] = useState('')
  const isService = kind === 'services'
  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      if (!name.trim() || !detail.trim()) throw new Error('Complete the required fields.')
      if (isService) {
        const price = parseMoney(detail)
        const vatBps = parseMoney(rate)
        if (vatBps > 10000) throw new Error('VAT must be between 0 and 100%.')
        const service = { name: name.trim(), price, vatBps }
        if (editing) workspace.updateService(editing, service)
        else workspace.addService(service)
      } else {
        const commissionBps = parseMoney(rate)
        if (commissionBps > 10000) throw new Error('Commission must be between 0 and 100%.')
        const employee = { name: name.trim(), title: detail.trim(), commissionBps }
        if (editing) workspace.updateStaff(editing, employee)
        else workspace.addStaff(employee)
      }
      setName(''); setDetail(''); setRate(initialRate); setError(''); setEditing('')
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to add entry.') }
  }
  return <>
    <div className="eyebrow">DEMO WORKSPACE</div>
    <h1>{isService ? 'Services' : 'Staff'}</h1>
    <p className="intro">{isService ? 'Manage services and their individual VAT rates.' : 'Manage employee profiles and commission rates.'}</p>
    <section className="setup-panel">
      <h2>{isService ? 'Service catalogue' : 'Employee profiles'}</h2>
      <div className="record-list">
        <PaginatedList label={isService ? 'Services' : 'Staff'}>
        {isService ? workspace.services.map(s => <div className="record-row" key={s.id}><strong>{s.name}</strong><span>{formatMoney(s.price)} · {s.vatBps / 100}% VAT</span>
          <button className="text-button" onClick={() => { setEditing(s.id); setName(s.name); setDetail((s.price / 100).toFixed(2)); setRate(String(s.vatBps / 100)); setError('') }}>Edit</button></div>)
          : workspace.staff.map(s => <div className="record-row" key={s.id}><strong>{s.name}</strong><span>{s.title} · {s.commissionBps / 100}% commission</span>
            <button className="text-button" onClick={() => { setEditing(s.id); setName(s.name); setDetail(s.title); setRate(String(s.commissionBps / 100)); setError('') }}>Edit</button></div>)}
        </PaginatedList>
      </div>
    </section>
    <section className="setup-panel">
      <h2>{editing ? (isService ? 'Edit service' : 'Edit employee') : (isService ? 'Add service' : 'Add employee')}</h2>
      <form onSubmit={add}>
        <div className="form-grid">
          <label>Name<input required value={name} onChange={e => setName(e.target.value)} /></label>
          <label>{isService ? 'Price (NGN)' : 'Job title'}<input required value={detail} onChange={e => setDetail(e.target.value)} /></label>
          <label>{isService ? 'VAT (%)' : 'Commission (%)'}<input required value={rate} onChange={e => setRate(e.target.value)} /></label>
        </div>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="button-row"><button className="primary-button">{editing ? 'Save changes' : `Add ${isService ? 'service' : 'employee'}`}</button>
          {editing && <button type="button" className="secondary-button" onClick={() => { setEditing(''); setName(''); setDetail(''); setRate(initialRate); setError('') }}>Cancel</button>}
        </div>
      </form>
    </section>
    <p className="preview-note">Demo changes are cleared when the page refreshes.</p>
    {isService && <p className="preview-note">VAT rates are editable per service. Sample rates are illustrative.</p>}
  </>
}

import { useState, type FormEvent, type ReactNode } from 'react'
import { formatMoney, parseMoney, type Staff, type Service } from '../operations/domain'
import { appointmentOverlaps, localDate, type Appointment } from './model'
import type { Management } from './useManagement'
import { PaginatedList } from '../../components/PaginatedList'

type Option = { value: string; label: string }
type Field = { name: string; label: string; type?: string; value?: string; options?: Option[]; optional?: boolean }
type Kind = 'customers' | 'inventory' | 'expenses' | 'appointments' | 'branches'
type Props = { kind: Kind; data: Management; services: Service[]; staff: Staff[] }
const options = (items: { id: string; name: string }[]) => items.map(item => ({ value: item.id, label: item.name }))

function EntryForm({ title, fields, onSubmit }: { title: string; fields: Field[]; onSubmit: (values: Record<string, string>) => void }) {
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries([...new FormData(form).entries()].map(([key, value]) => [key, String(value).trim()]))
    try {
      if (fields.some(f => !f.optional && !values[f.name])) throw new Error('Complete all required fields.')
      onSubmit(values); form.reset(); setError(''); setMessage('Demo entry added.')
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to add entry.'); setMessage('') }
  }
  return <section className="setup-panel"><h2>{title}</h2><form onSubmit={submit}>
    <div className="form-grid">{fields.map(field => <label key={field.name}>{field.label}
      {field.options ? <select name={field.name} required={!field.optional} defaultValue={field.value ?? ''}>
        <option value="" disabled>Select an option</option>{field.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select> : <input name={field.name} type={field.type ?? 'text'} defaultValue={field.value ?? ''} required={!field.optional} />}
    </label>)}</div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {message && <p className="success-message" role="status">{message}</p>}
    <button className="primary-button">Add demo entry</button>
  </form></section>
}

function Records({ title, children, empty }: { title: string; children: ReactNode; empty: boolean }) {
  return <section className="setup-panel"><h2>{title}</h2>{empty ? <p className="preview-note">No entries yet.</p> : <div className="record-list"><PaginatedList label={title}>{children}</PaginatedList></div>}</section>
}

function integer(value: string, min = 0) {
  const n = Number(value)
  if (!Number.isSafeInteger(n) || n < min) throw new Error(`Enter a whole number of at least ${min}.`)
  return n
}

export function ManagementPage({ kind, data, services, staff }: Props) {
  let content: ReactNode
  let title: string
  if (kind === 'customers') {
    title = 'Customers'
    content = <>
      <Records title="Customer directory" empty={!data.customers.length}>{data.customers.map(c => <div className="record-row" key={c.id}><strong>{c.name}</strong><span>{[c.phone, c.email].filter(Boolean).join(' · ') || 'No contact details'}</span></div>)}</Records>
      <EntryForm title="Add customer" fields={[{ name: 'name', label: 'Full name' }, { name: 'phone', label: 'Phone', optional: true }, { name: 'email', label: 'Email', type: 'email', optional: true }]}
        onSubmit={v => data.addCustomer({ name: v.name, phone: v.phone, email: v.email })} />
    </>
  } else if (kind === 'expenses') {
    title = 'Expenses'
    content = <>
      <Records title="Expense records" empty={!data.expenses.length}>{data.expenses.map(e => <div className="record-row" key={e.id}><strong>{e.category} · {e.description}</strong><span>{e.date} · {formatMoney(e.amount)}</span></div>)}</Records>
      <EntryForm title="Record expense" fields={[{ name: 'category', label: 'Category' }, { name: 'description', label: 'Description' }, { name: 'amount', label: 'Amount (NGN)' }, { name: 'date', label: 'Date', type: 'date', value: localDate() }, { name: 'branchId', label: 'Branch', options: options(data.branches) }, { name: 'method', label: 'Payment method', options: ['Cash', 'Transfer', 'Card', 'Other'].map(value => ({ value, label: value })) }]}
        onSubmit={v => data.addExpense({ category: v.category, description: v.description, amount: parseMoney(v.amount), date: v.date, method: v.method, branchId: v.branchId })} />
    </>
  } else if (kind === 'inventory') {
    title = 'Inventory'
    content = <>
      <Records title="Products" empty={!data.products.length}>{data.products.map(p => <div className="record-row" key={p.id}><strong>{p.name}</strong><span>{p.stock} in stock {p.stock <= p.minimum ? '· Low stock' : ''} · {formatMoney(p.price)}</span></div>)}</Records>
      <EntryForm title="Add product" fields={[{ name: 'name', label: 'Product name' }, { name: 'cost', label: 'Purchase price (NGN)' }, { name: 'price', label: 'Selling price (NGN)' }, { name: 'stock', label: 'Opening stock', value: '0' }, { name: 'minimum', label: 'Minimum stock', value: '0' }, { name: 'rate', label: 'Commission (%)', value: '0' }]}
        onSubmit={v => {
          const commissionBps = parseMoney(v.rate)
          if (commissionBps > 10000) throw new Error('Commission cannot exceed 100%.')
          data.addProduct({ name: v.name, cost: parseMoney(v.cost), price: parseMoney(v.price), stock: integer(v.stock), minimum: integer(v.minimum), commissionBps })
        }} />
      <EntryForm title="Record stock movement" fields={[{ name: 'product', label: 'Product', options: options(data.products) }, { name: 'quantity', label: 'Quantity', value: '1' }, { name: 'reason', label: 'Movement', options: ['Purchase', 'Return', 'Damage', 'Adjustment'].map(value => ({ value, label: value })) }]}
        onSubmit={v => data.moveStock(v.product, integer(v.quantity, 1) * (v.reason === 'Damage' ? -1 : 1), v.reason)} />
      <Records title="Movement history" empty={!data.movements.length}>{data.movements.map(m => <div className="record-row" key={m.id}><strong>{data.products.find(p => p.id === m.productId)?.name}</strong><span>{m.reason} · {m.quantity} · {m.date}</span></div>)}</Records>
    </>
  } else if (kind === 'appointments') {
    title = 'Appointments'
    content = <>
      <Records title="Booking schedule" empty={!data.appointments.length}>{data.appointments.map(a => <div className="record-row" key={a.id}>
        <strong>{data.customers.find(c => c.id === a.customerId)?.name} · {services.find(s => s.id === a.serviceId)?.name}</strong>
        <span>{a.date} {a.time} · {staff.find(s => s.id === a.staffId)?.name}</span>
        <select aria-label="Appointment status" value={a.status} onChange={e => data.setAppointmentStatus(a.id, e.target.value)}>
          {['Pending', 'Confirmed', 'Checked in', 'In progress', 'Completed', 'Cancelled', 'No-show'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>)}</Records>
      <EntryForm title="Book appointment" fields={[
        { name: 'customerId', label: 'Customer', options: options(data.customers) },
        { name: 'serviceId', label: 'Service', options: options(services) },
        { name: 'staffId', label: 'Employee', options: options(staff) },
        { name: 'date', label: 'Date', type: 'date', value: localDate() },
        { name: 'time', label: 'Start time', type: 'time', value: '09:00' },
        { name: 'duration', label: 'Duration (minutes)', value: '60' },
      ]} onSubmit={v => {
        const appointment: Omit<Appointment, 'id'> = { customerId: v.customerId, serviceId: v.serviceId, staffId: v.staffId, date: v.date, time: v.time, duration: integer(v.duration, 1), status: 'Pending' }
        const [h, m] = v.time.split(':').map(Number)
        if (h * 60 + m + appointment.duration > 1440) throw new Error('Booking must end within the selected day.')
        if (appointmentOverlaps(data.appointments, { ...appointment, id: '' })) throw new Error('This employee already has a booking at that time.')
        data.addAppointment(appointment)
      }} />
    </>
  } else {
    title = 'Branches'
    content = <>
      <Records title="Business locations" empty={!data.branches.length}>{data.branches.map(b => <div className="record-row" key={b.id}><strong>{b.name}</strong><span>{b.address}</span></div>)}</Records>
      <EntryForm title="Add branch" fields={[{ name: 'name', label: 'Branch name' }, { name: 'address', label: 'Address' }]} onSubmit={v => data.addBranch({ name: v.name, address: v.address })} />
    </>
  }
  return <><div className="eyebrow">DEMO WORKSPACE</div><h1>{title}</h1><p className="intro">Manage sample {title.toLowerCase()} in this session.</p>{content}<p className="preview-note">Demo changes are cleared when the page refreshes.</p></>
}

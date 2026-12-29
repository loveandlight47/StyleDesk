import { useState, type FormEvent } from 'react'
import { calculateSale, formatMoney, parseMoney, type CartItem, type Payment } from './domain'
import type { DemoWorkspace } from './useDemoWorkspace'
import type { Management } from '../management/useManagement'

export function PointOfSale({ workspace, management, defaultTaxBps }: { workspace: DemoWorkspace; management: Management; defaultTaxBps: number }) {
  const catalogue = [...workspace.services, ...management.products.map(p => ({ id: `product:${p.id}`, name: p.name, price: p.price, commissionBps: p.commissionBps }))]
  const [serviceId, setServiceId] = useState(workspace.services[0]?.id ?? '')
  const [branchId, setBranchId] = useState(management.branches[0]?.id ?? '')
  const [staffId, setStaffId] = useState(workspace.staff[0]?.id ?? '')
  const [quantity, setQuantity] = useState(1)
  const [cart, setCart] = useState<CartItem[]>([])
  const [discount, setDiscount] = useState('0')
  const [tax, setTax] = useState(String(defaultTaxBps / 100))
  const [tip, setTip] = useState('0')
  const [cash, setCash] = useState('0')
  const [transfer, setTransfer] = useState('0')
  const [card, setCard] = useState('0')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const base = () => ({
    cart, services: catalogue, staff: workspace.staff,
    discount: parseMoney(discount), taxBps: parseMoney(tax), tip: parseMoney(tip),
    id: 'PREVIEW', date: new Date().toISOString(), branchId,
  })
  let preview: ReturnType<typeof calculateSale> | undefined
  try { if (cart.length) preview = calculateSale({ ...base(), payments: [] }) } catch { /* Invalid amounts are shown on submission. */ }

  function complete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const payments: Payment[] = [
        { method: 'Cash', amount: parseMoney(cash) },
        { method: 'Transfer', amount: parseMoney(transfer) },
        { method: 'Card', amount: parseMoney(card) },
      ].filter(p => p.amount > 0) as Payment[]
      const sale = calculateSale({ ...base(), payments })
      if (!sale.paid) throw new Error('Enter at least one payment.')
      const productQuantities = new Map<string, number>()
      for (const line of cart) {
        if (line.serviceId.startsWith('product:')) {
          const productId = line.serviceId.slice('product:'.length)
          productQuantities.set(productId, (productQuantities.get(productId) ?? 0) + line.quantity)
        }
      }
      for (const [id, quantity] of productQuantities) {
        const product = management.products.find(p => p.id === id)
        if (!product || product.stock < quantity) throw new Error('Insufficient product stock.')
      }
      for (const [id, quantity] of productQuantities) management.moveStock(id, -quantity, 'Sale')
      workspace.addSale(sale)
      setCart([]); setDiscount('0'); setTax(String(defaultTaxBps / 100)); setTip('0')
      setCash('0'); setTransfer('0'); setCard('0')
      setError(''); setMessage('Demo sale recorded in this session.')
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to record sale.'); setMessage('') }
  }
  return <>
    <div className="eyebrow">DEMO WORKSPACE</div><h1>Point of Sale</h1>
    <p className="intro">Build a sample sale and record its payment breakdown.</p>
    {message && <p className="success-message" role="status">{message}</p>}
    <section className="setup-panel">
      <h2>Add a service or product</h2>
      <div className="form-grid">
        <label>Branch<select value={branchId} onChange={e => setBranchId(e.target.value)}>{management.branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
        <label>Item<select value={serviceId} onChange={e => setServiceId(e.target.value)}>{catalogue.map(s => <option key={s.id} value={s.id}>{s.name} · {formatMoney(s.price)}</option>)}</select></label>
        <label>Employee<select value={staffId} onChange={e => setStaffId(e.target.value)}>{workspace.staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label>Quantity<input type="number" min="1" step="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))} /></label>
      </div>
      <button className="primary-button" disabled={!serviceId || !staffId || !Number.isSafeInteger(quantity) || quantity < 1} onClick={() => { setCart(current => [...current, { serviceId, staffId, quantity }]); setMessage('') }}>Add to sale</button>
    </section>
    <section className="setup-panel">
      <h2>Sale details</h2>
      {!cart.length && <p className="preview-note">Add a service to begin.</p>}
      <div className="record-list">{cart.map((item, index) => <div className="record-row" key={index}>
        <span>{catalogue.find(s => s.id === item.serviceId)?.name} × {item.quantity} · {workspace.staff.find(s => s.id === item.staffId)?.name}</span>
        <button className="text-button" onClick={() => setCart(current => current.filter((_, i) => i !== index))}>Remove</button>
      </div>)}</div>
      <form onSubmit={complete}>
        <div className="form-grid">
          <label>Discount (NGN)<input value={discount} onChange={e => setDiscount(e.target.value)} /></label>
          <label>Tax rate (%)<input value={tax} onChange={e => setTax(e.target.value)} /></label>
          <label>Tip (NGN)<input value={tip} onChange={e => setTip(e.target.value)} /></label>
        </div>
        {preview && <div className="sale-total"><span>Total including tax and tip</span><strong>{formatMoney(preview.total)}</strong></div>}
        <h3 className="subheading">Payment breakdown</h3>
        <div className="form-grid">
          <label>Cash (NGN)<input value={cash} onChange={e => setCash(e.target.value)} /></label>
          <label>Transfer (NGN)<input value={transfer} onChange={e => setTransfer(e.target.value)} /></label>
          <label>Card (NGN)<input value={card} onChange={e => setCard(e.target.value)} /></label>
        </div>
        <div className="button-row">
          <button type="button" className="secondary-button" disabled={!preview} onClick={() => { setCash(((preview?.total ?? 0) / 100).toFixed(2)); setTransfer('0'); setCard('0') }}>Fill cash total</button>
          <button className="primary-button" disabled={!cart.length}>Record demo sale</button>
        </div>
        {error && <p role="alert" className="form-error">{error}</p>}
      </form>
    </section>
    <p className="preview-note">Sample calculations only. No real payment is collected.</p>
  </>
}

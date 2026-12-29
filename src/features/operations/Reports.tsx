import { useState } from 'react'
import { formatMoney, type Sale } from './domain'
import { summarizeSales, type DemoWorkspace } from './useDemoWorkspace'
import type { Branch, Expense } from '../management/model'
import type { Management } from '../management/useManagement'
import { Receipt } from './Receipt'
import { PaginatedList } from '../../components/PaginatedList'

function localDay(date: string) {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function SalesReport({ workspace, expenses, management, history = false }: { workspace: DemoWorkspace; expenses: Expense[]; management: Management; history?: boolean }) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [branch, setBranch] = useState('')
  const sales = workspace.sales.filter(s => (!from || localDay(s.date) >= from) && (!to || localDay(s.date) <= to) && (!branch || s.branchId === branch)).reverse()
  const totals = summarizeSales(sales, workspace.refunds)
  function refund(sale: Sale) {
    if (workspace.refunds.some(r => r.saleId === sale.id)) return
    const quantities = new Map<string, number>()
    for (const line of sale.lines) {
      if (line.serviceId.startsWith('product:')) {
        const id = line.serviceId.slice('product:'.length)
        quantities.set(id, (quantities.get(id) ?? 0) + line.quantity)
      }
    }
    for (const [id, quantity] of quantities) management.moveStock(id, quantity, 'Return')
    workspace.refundSale(sale)
  }
  const expenseTotal = expenses.filter(e => (!from || e.date >= from) && (!to || e.date <= to) && (!branch || e.branchId === branch)).reduce((n, e) => n + e.amount, 0)
  function exportCsv() {
    const rows = [
      'Transaction,Date,Gross minor units,Discount minor units,Tax minor units,Tip minor units,Total minor units,Paid minor units,Balance minor units,Commission minor units,Refunded payment minor units',
      ...sales.map(s => [s.id, localDay(s.date), s.gross, s.discount, s.tax, s.tip, s.total, s.paid, s.balance, s.lines.reduce((n, l) => n + l.commission, 0), workspace.refunds.find(r => r.saleId === s.id)?.paid ?? 0].join(',')),
    ]
    const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url; link.download = 'styledesk-demo-sales.csv'; link.click()
    URL.revokeObjectURL(url)
  }
  return <>
    <div className="eyebrow">DEMO WORKSPACE</div><h1>{history ? 'Sales history' : 'Reports'}</h1>
    <p className="intro">Review sample transactions and their financial breakdown.</p>
    <section className="setup-panel">
      <h2>Date range</h2>
      <div className="form-grid">
        <label>From<input type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
        <label>To<input type="date" value={to} onChange={e => setTo(e.target.value)} /></label>
        <label>Branch<select value={branch} onChange={e => setBranch(e.target.value)}><option value="">All branches</option>{management.branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      </div>
      <button className="secondary-button" onClick={exportCsv}>Export CSV</button>
    </section>
    <section className="overview">
      <div className="metric-grid">{([
        ['Gross sales', totals.gross], ['Discounts', totals.discount], ['Tax after returns', totals.tax],
        ['Tips', totals.tips], ['Amount paid', totals.paid], ['Outstanding', totals.balance],
        ['Commissions', totals.commission], ['Gross less discounts, after returns', totals.netSales], ['Refunded payments', totals.refunds], ['Expenses', expenseTotal],
      ] as const).map(([label, amount]) => <article className="metric" key={label}><span>{label}</span><strong className="money-metric">{formatMoney(amount)}</strong></article>)}</div>
    </section>
    <section className="setup-panel"><h2>Transactions</h2>
      {!sales.length && <p className="preview-note">No transactions in this range.</p>}
      <p className="preview-note">Refunds are included with the original sale date.</p>
      <PaginatedList key={JSON.stringify([from, to, branch])} label="Transactions">
        {sales.map(s => <SaleRecord key={s.id} sale={s} branch={management.branches.find(b => b.id === s.branchId)} refunded={workspace.refunds.some(r => r.saleId === s.id)} onRefund={() => refund(s)} />)}
      </PaginatedList>
    </section>
    <section className="setup-panel"><h2>Commission by employee</h2>
      <PaginatedList label="Employee commissions">{workspace.staff.map(person => {
        const amount = sales.filter(s => !workspace.refunds.some(r => r.saleId === s.id)).flatMap(s => s.lines).filter(l => l.staffId === person.id).reduce((n, l) => n + l.commission, 0)
        return <div className="record-row" key={person.id}><strong>{person.name}</strong><span>{formatMoney(amount)}</span></div>
      })}</PaginatedList>
    </section>
  </>
}

function SaleRecord({ sale, branch, refunded, onRefund }: { sale: Sale; branch?: Branch; refunded: boolean; onRefund: () => void }) {
  const [confirm, setConfirm] = useState(false)
  const [receipt, setReceipt] = useState(false)
  return <details className="sale-record">
    <summary><span><strong>{sale.id}</strong> · {localDay(sale.date)}</span><strong>{formatMoney(sale.total)}</strong></summary>
    <div className="sale-detail">
      {sale.lines.map((line, index) => <div className="record-row" key={index}><span>{line.serviceName} × {line.quantity} · {line.staffName} · VAT {line.vatBps / 100}%</span><span>{formatMoney(line.net)}</span></div>)}
      <p>Discount {formatMoney(sale.discount)} · Tax {formatMoney(sale.tax)} · Tip {formatMoney(sale.tip)}</p>
      <p>Paid {formatMoney(sale.paid)} · Balance {formatMoney(sale.balance)}</p>
      <p>{sale.payments.map(p => `${p.method} ${formatMoney(p.amount)}`).join(' · ')}</p>
      <button className="secondary-button" onClick={() => setReceipt(true)}>View receipt</button>
      {receipt && <Receipt sale={sale} branch={branch} refunded={refunded} onClose={() => setReceipt(false)} />}
      {refunded ? <p>Refunded · Original record preserved</p> : confirm
        ? <div className="button-row"><button className="primary-button" onClick={() => { onRefund(); setConfirm(false) }}>Confirm demo refund</button><button className="secondary-button" onClick={() => setConfirm(false)}>Cancel</button></div>
        : <button className="secondary-button" onClick={() => setConfirm(true)}>Refund demo sale</button>}
    </div>
  </details>
}

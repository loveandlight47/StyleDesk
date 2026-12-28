import { useState } from 'react'
import { localDate } from '../management/model'
import type { Management } from '../management/useManagement'
import { formatMoney } from './domain'
import { summarizeSales, type DemoWorkspace } from './useDemoWorkspace'

const periods = ['Today', 'Yesterday', 'This week', 'This month', 'Last month', 'Custom'] as const
type Period = typeof periods[number]

export function periodRange(period: Period, now = new Date()): [string, string] {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const end = new Date(start)
  if (period === 'Yesterday') { start.setDate(start.getDate() - 1); end.setDate(end.getDate() - 1) }
  if (period === 'This week') start.setDate(start.getDate() - (start.getDay() + 6) % 7)
  if (period === 'This month') start.setDate(1)
  if (period === 'Last month') {
    start.setDate(1); start.setMonth(start.getMonth() - 1)
    end.setDate(0)
  }
  return [localDate(start), localDate(end)]
}

export function DashboardOverview({ workspace, management }: { workspace: DemoWorkspace; management: Management }) {
  const [period, setPeriod] = useState<Period>('Today')
  const [from, setFrom] = useState(localDate())
  const [to, setTo] = useState(localDate())
  const [branch, setBranch] = useState('')
  const [start, end] = period === 'Custom' ? [from, to] : periodRange(period)
  const sales = workspace.sales.filter(s => {
    const day = localDate(new Date(s.date))
    return day >= start && day <= end && (!branch || s.branchId === branch)
  })
  const totals = summarizeSales(sales, workspace.refunds)
  const expenses = management.expenses.filter(e => e.date >= start && e.date <= end && (!branch || e.branchId === branch)).reduce((n, e) => n + e.amount, 0)
  return <section className="overview">
    <div className="section-heading"><h2>Business overview</h2><span>Sample data</span></div>
    <div className="form-grid dashboard-filters">
      <label>Period<select value={period} onChange={e => setPeriod(e.target.value as Period)}>{periods.map(p => <option key={p}>{p}</option>)}</select></label>
      <label>Branch<select value={branch} onChange={e => setBranch(e.target.value)}><option value="">All branches</option>{management.branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      {period === 'Custom' && <>
        <label>From<input type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
        <label>To<input type="date" value={to} onChange={e => setTo(e.target.value)} /></label>
      </>}
    </div>
    <div className="metric-grid">{([
      ['Amount paid', formatMoney(totals.paid)], ['Transactions', String(sales.length)],
      ['Expenses', formatMoney(expenses)], ['Commissions', formatMoney(totals.commission)],
    ]).map(([label, value]) => <article className="metric" key={label}><span>{label}</span><strong className="money-metric">{value}</strong><small>Demo workspace</small></article>)}</div>
  </section>
}

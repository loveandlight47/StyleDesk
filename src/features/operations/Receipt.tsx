import { useEffect, useRef, useState } from 'react'
import { formatMoney, type Sale } from './domain'
import type { Branch } from '../management/model'

export function Receipt({ sale, branch, refunded, onClose }: { sale: Sale; branch?: Branch; refunded: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState('')
  const closeButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeButton.current?.focus()
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])
  const lines = [
    'StyleDesk Demo Salon', branch?.name ?? 'Main branch', branch?.address ?? '',
    `${sale.id} · ${new Date(sale.date).toLocaleString()}`,
    ...sale.lines.map(l => `${l.serviceName} × ${l.quantity} · ${l.staffName} · ${formatMoney(l.net)}`),
    `Gross: ${formatMoney(sale.gross)}`, `Discount: ${formatMoney(sale.discount)}`,
    `Tax: ${formatMoney(sale.tax)}`, `Tip: ${formatMoney(sale.tip)}`,
    `Total: ${formatMoney(sale.total)}`, ...sale.payments.map(p => `${p.method}: ${formatMoney(p.amount)}`),
    `Paid: ${formatMoney(sale.paid)}`, `Balance: ${formatMoney(refunded ? 0 : sale.balance)}`,
    ...(refunded ? ['REFUNDED'] : []), 'Sample receipt',
  ]
  async function copy() {
    try { await navigator.clipboard.writeText(lines.filter(Boolean).join('\n')); setCopied('Receipt copied.') }
    catch { setCopied('Copy is unavailable in this browser. You can print the receipt instead.') }
  }
  return <div className="receipt-overlay" role="dialog" aria-modal="true" aria-label="Sale receipt">
    <div className="receipt-dialog">
      <div className="receipt-actions">
        <button className="secondary-button" ref={closeButton} onClick={onClose}>Close</button>
        <button className="secondary-button" onClick={() => window.print()}>Print receipt</button>
        <button className="primary-button" onClick={copy}>Copy receipt</button>
      </div>
      {copied && <p className="receipt-actions" role="status">{copied}</p>}
      <div className="receipt-sheet">
        <h2>StyleDesk Demo Salon</h2><p>{branch?.name ?? 'Main branch'}</p><p>{branch?.address}</p>
        <div className="receipt-section"><strong>{sale.id}</strong><p>{new Date(sale.date).toLocaleString()}</p>{refunded && <strong>REFUNDED</strong>}</div>
        {sale.lines.map((line, index) => <div className="receipt-line" key={index}>
          <span>{line.serviceName} × {line.quantity}<small>{line.staffName} · VAT {line.vatBps / 100}% ({formatMoney(line.vat)})</small></span><span>{formatMoney(line.net)}</span>
        </div>)}
        <div className="receipt-section">
          {([['Gross', sale.gross], ['Discount', sale.discount], ['Tax', sale.tax], ['Tip', sale.tip], ['Total', sale.total]] as const)
            .map(([label, amount]) => <div className="receipt-line" key={label}><span>{label}</span><strong>{formatMoney(amount)}</strong></div>)}
        </div>
        <div className="receipt-section">
          {sale.payments.map((p, index) => <div className="receipt-line" key={index}><span>{p.method}</span><span>{formatMoney(p.amount)}</span></div>)}
          <div className="receipt-line"><strong>Paid</strong><strong>{formatMoney(sale.paid)}</strong></div>
          <div className="receipt-line"><strong>Balance</strong><strong>{formatMoney(refunded ? 0 : sale.balance)}</strong></div>
        </div>
        <p className="receipt-section">Sample receipt</p>
      </div>
    </div>
  </div>
}

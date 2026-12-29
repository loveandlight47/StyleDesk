import { Children, useState, type ReactNode } from 'react'
import { pageRange } from '../lib/pagination'

export function PaginatedList({ children, label }: { children: ReactNode; label: string }) {
  const [requestedPage, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const items = Children.toArray(children)
  const { page, pageCount, start, end } = pageRange(items.length, requestedPage, pageSize)
  return <>
    <div className="paginated-items">{items.slice(start, end)}</div>
    {items.length > 0 && <nav className="pagination" aria-label={`${label} pagination`}>
      <span aria-live="polite">Showing {start + 1}–{end} of {items.length}</span>
      <label>Per page <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1) }}>
        {[10, 25, 50].map(size => <option key={size} value={size}>{size}</option>)}
      </select></label>
      <div className="pagination-actions">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label={`Previous page of ${label}`}>Previous</button>
        <span>Page {page} of {pageCount}</span>
        <button disabled={page >= pageCount} onClick={() => setPage(page + 1)} aria-label={`Next page of ${label}`}>Next</button>
      </div>
    </nav>}
  </>
}

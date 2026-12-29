export function pageRange(total: number, requestedPage: number, pageSize: number) {
  if (!Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(pageSize) || pageSize < 1) {
    throw new Error('Invalid pagination size.')
  }
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(pageCount, Math.max(1, Number.isSafeInteger(requestedPage) ? requestedPage : 1))
  const start = (page - 1) * pageSize
  return { page, pageCount, start, end: Math.min(start + pageSize, total) }
}

import type { Service } from '../features/operations/domain.ts'
import type { BusinessCatalogueRepository, PageRequest, RecordPage, ServiceInput, StaffInput, StaffRecord } from './businessCatalogue.ts'

// The caller supplies an existing Supabase client. Client setup and account
// workflows are outside this business-data adapter.
export type CatalogueClient = { from: (table: 'services' | 'staff') => unknown }
type Result = { data: unknown; count: number | null; error: { message: string } | null }
type Query = PromiseLike<Result> & {
  select: (columns: string, options?: { count: 'exact' }) => Query
  insert: (row: Record<string, unknown>) => Query
  update: (row: Record<string, unknown>) => Query
  eq: (column: string, value: string) => Query
  order: (column: string, options: { ascending: boolean }) => Query
  range: (from: number, to: number) => Query
  single: () => Query
}

const serviceColumns = 'id,name,price_minor,vat_bps'
const staffColumns = 'id,full_name,job_title,commission_bps,branch_id'

function checkedPage(page: PageRequest) {
  if (!Number.isSafeInteger(page.page) || page.page < 1 || !Number.isSafeInteger(page.size) || page.size < 1 || page.size > 50) {
    throw new Error('Page must be positive and size must be between 1 and 50.')
  }
  const start = (page.page - 1) * page.size
  if (!Number.isSafeInteger(start + page.size)) throw new Error('Page is too large.')
  return { start, end: start + page.size - 1 }
}
function rate(value: number, name: string) {
  if (!Number.isSafeInteger(value) || value < 0 || value > 10000) throw new Error(`Invalid ${name}.`)
  return value
}
function minor(value: unknown) {
  const n = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value
  if (typeof n !== 'number' || !Number.isSafeInteger(n) || n < 0) throw new Error('Invalid monetary amount.')
  return n
}
function row(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid database record.')
  return value as Record<string, unknown>
}
function stringField(value: unknown) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Invalid text field.')
  return value
}
function serviceFrom(value: unknown): Service {
  const r = row(value)
  return { id: stringField(r.id), name: stringField(r.name), price: minor(r.price_minor), vatBps: rate(minor(r.vat_bps), 'VAT rate') }
}
function staffFrom(value: unknown): StaffRecord {
  const r = row(value)
  return { id: stringField(r.id), name: stringField(r.full_name), title: stringField(r.job_title),
    commissionBps: rate(minor(r.commission_bps), 'commission rate'), branchId: stringField(r.branch_id) }
}
async function result(query: Query) {
  const response = await query
  if (response.error) throw new Error(response.error.message)
  return response
}

export function createSupabaseCatalogue(client: CatalogueClient): BusinessCatalogueRepository {
  const table = (name: 'services' | 'staff') => client.from(name) as Query
  async function list<T>(name: 'services' | 'staff', columns: string, sort: string, businessId: string,
    page: PageRequest, decode: (value: unknown) => T): Promise<RecordPage<T>> {
    const { start, end } = checkedPage(page)
    const response = await result(table(name).select(columns, { count: 'exact' })
      .eq('tenant_id', businessId).order(sort, { ascending: true }).order('id', { ascending: true }).range(start, end))
    if (!Array.isArray(response.data) || response.count === null) throw new Error('Incomplete page response.')
    return { records: response.data.map(decode), total: response.count, ...page }
  }
  async function save<T>(name: 'services' | 'staff', columns: string, businessId: string, id: string | undefined,
    values: Record<string, unknown>, decode: (value: unknown) => T): Promise<T> {
    const query = id
      ? table(name).update({ ...values, updated_at: new Date().toISOString() }).eq('tenant_id', businessId).eq('id', id)
      : table(name).insert({ ...values, tenant_id: businessId })
    const response = await result(query.select(columns).single())
    return decode(response.data)
  }
  return {
    listServices: (businessId, page) => list('services', serviceColumns, 'name', businessId, page, serviceFrom),
    saveService: async (businessId, input: ServiceInput) => save('services', serviceColumns, businessId, input.id, {
      name: stringField(input.name), price_minor: minor(input.price), vat_bps: rate(input.vatBps, 'VAT rate'),
    }, serviceFrom),
    listStaff: (businessId, page) => list('staff', staffColumns, 'full_name', businessId, page, staffFrom),
    saveStaff: async (businessId, input: StaffInput) => save('staff', staffColumns, businessId, input.id, {
      full_name: stringField(input.name), job_title: stringField(input.title), branch_id: stringField(input.branchId),
      commission_bps: rate(input.commissionBps, 'commission rate'),
    }, staffFrom),
  }
}

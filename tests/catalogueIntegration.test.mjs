import test from 'node:test'
import assert from 'node:assert/strict'
import { createSupabaseCatalogue } from '../src/services/supabaseCatalogue.ts'

// A small query-builder double for the adapter's Supabase calls.
function fakeClient() {
  const tables = {
    services: [
      { id: 's2', tenant_id: 'b1', name: 'Braids', price_minor: 1000000, vat_bps: 750 },
      { id: 's1', tenant_id: 'b1', name: 'Haircut', price_minor: '500000', vat_bps: 500 },
      { id: 's3', tenant_id: 'b2', name: 'Nails', price_minor: 400000, vat_bps: 0 },
    ],
    staff: [],
  }
  let sequence = 0
  class Query {
    constructor(name) { this.name = name; this.filters = []; this.sorts = []; this.bounds = null; this.mode = 'read' }
    select() { return this }
    eq(key, value) { this.filters.push([key, value]); return this }
    order(key) { this.sorts.push(key); return this }
    range(start, end) { this.bounds = [start, end]; return this }
    single() { this.one = true; return this }
    insert(value) { this.mode = 'insert'; this.value = value; return this }
    update(value) { this.mode = 'update'; this.value = value; return this }
    then(resolve, reject) {
      const table = tables[this.name]
      let data = table.filter(r => this.filters.every(([k, v]) => r[k] === v))
      if (this.mode === 'insert') { const record = { ...this.value, id: `new-${++sequence}` }; table.push(record); data = [record] }
      if (this.mode === 'update') { data.forEach(r => Object.assign(r, this.value)) }
      if (this.sorts.length) data.sort((a, b) => {
        for (const key of this.sorts) { const difference = String(a[key]).localeCompare(String(b[key])); if (difference) return difference }
        return 0
      })
      const count = data.length
      if (this.bounds) data = data.slice(this.bounds[0], this.bounds[1] + 1)
      return Promise.resolve({ data: this.one ? data[0] ?? null : data, count, error: null }).then(resolve, reject)
    }
  }
  return { from: name => new Query(name), tables }
}

test('service pages map minor units and VAT with stable ordering', async () => {
  const repo = createSupabaseCatalogue(fakeClient())
  const page = await repo.listServices('b1', { page: 2, size: 1 })
  assert.deepEqual(page, { records: [{ id: 's1', name: 'Haircut', price: 500000, vatBps: 500 }], total: 2, page: 2, size: 1 })
  await assert.rejects(repo.listServices('b1', { page: 0, size: 10 }))
})
test('service and employee writes map the draft schema fields', async () => {
  const client = fakeClient()
  const repo = createSupabaseCatalogue(client)
  const service = await repo.saveService('b1', { name: 'Spa', price: 200000, vatBps: 750 })
  const updated = await repo.saveService('b1', { ...service, vatBps: 500 })
  assert.equal(updated.vatBps, 500)
  const employee = await repo.saveStaff('b1', { name: 'Sample', title: 'Stylist', branchId: 'branch-1', commissionBps: 3000 })
  assert.equal(employee.commissionBps, 3000)
  assert.equal(client.tables.staff[0].branch_id, 'branch-1')
  assert.equal((await repo.listStaff('b1', { page: 1, size: 10 })).total, 1)
  await assert.rejects(repo.saveStaff('b1', { ...employee, commissionBps: 10001 }))
})

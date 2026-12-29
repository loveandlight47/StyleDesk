import type { Service, Staff } from '../features/operations/domain.ts'

export type StaffRecord = Staff & { branchId: string }
export type PageRequest = { page: number; size: number }
export type RecordPage<T> = { records: T[]; total: number; page: number; size: number }
export type ServiceInput = Omit<Service, 'id'> & { id?: string }
export type StaffInput = Omit<StaffRecord, 'id'> & { id?: string }

// Business context identifies the catalogue being edited. This interface
// does not establish access rights or replace backend access controls.
export interface BusinessCatalogueRepository {
  listServices(businessId: string, page: PageRequest): Promise<RecordPage<Service>>
  saveService(businessId: string, service: ServiceInput): Promise<Service>
  listStaff(businessId: string, page: PageRequest): Promise<RecordPage<StaffRecord>>
  saveStaff(businessId: string, employee: StaffInput): Promise<StaffRecord>
}

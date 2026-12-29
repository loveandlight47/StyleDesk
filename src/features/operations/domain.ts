export * from '../../../supabase/functions/_shared/sales.ts'
import type { Service, Staff } from '../../../supabase/functions/_shared/sales.ts'

export const sampleServices: Service[] = [
  { id: 'haircut', name: 'Haircut', price: 500000, commissionBps: 3000 },
  { id: 'braids', name: 'Braiding', price: 1800000, commissionBps: 3500 },
  { id: 'manicure', name: 'Manicure', price: 450000, commissionBps: 2500 },
]
export const sampleStaff: Staff[] = [
  { id: 'amara', name: 'Amara Okafor', title: 'Hair stylist' },
  { id: 'tobi', name: 'Tobi Bello', title: 'Barber' },
  { id: 'zainab', name: 'Zainab Musa', title: 'Nail technician' },
]

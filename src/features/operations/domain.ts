export * from '../../../supabase/functions/_shared/sales.ts'
import type { Service, Staff } from '../../../supabase/functions/_shared/sales.ts'

export const sampleServices: Service[] = [
  { id: 'haircut', name: 'Haircut', price: 500000, vatBps: 750 },
  { id: 'braids', name: 'Braiding', price: 1800000, vatBps: 750 },
  { id: 'manicure', name: 'Manicure', price: 450000, vatBps: 750 },
]
export const sampleStaff: Staff[] = [
  { id: 'amara', name: 'Amara Okafor', title: 'Hair stylist', commissionBps: 3000 },
  { id: 'tobi', name: 'Tobi Bello', title: 'Barber', commissionBps: 3000 },
  { id: 'zainab', name: 'Zainab Musa', title: 'Nail technician', commissionBps: 2500 },
]

export const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'pos', label: 'Point of Sale', icon: 'bag' },
  { id: 'services', label: 'Services', icon: 'spark' },
  { id: 'staff', label: 'Staff', icon: 'users' },
  { id: 'commissions', label: 'Commissions', icon: 'chart' },
  { id: 'branches', label: 'Branches', icon: 'shop' },
  { id: 'history', label: 'Sales history', icon: 'wallet' },
  { id: 'appointments', label: 'Appointments', icon: 'calendar' },
  { id: 'inventory', label: 'Inventory', icon: 'box' },
  { id: 'expenses', label: 'Expenses', icon: 'wallet' },
  { id: 'customers', label: 'Customers', icon: 'person' },
  { id: 'reports', label: 'Reports', icon: 'chart' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'billing', label: 'Billing', icon: 'card' },
] as const

export type PageId = typeof navigation[number]['id'] | 'onboarding'

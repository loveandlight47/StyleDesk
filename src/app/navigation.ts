export const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'pos', label: 'Point of Sale', icon: 'bag' },
  { id: 'staff', label: 'Staff', icon: 'users' },
  { id: 'appointments', label: 'Appointments', icon: 'calendar' },
  { id: 'inventory', label: 'Inventory', icon: 'box' },
  { id: 'expenses', label: 'Expenses', icon: 'wallet' },
  { id: 'customers', label: 'Customers', icon: 'person' },
  { id: 'reports', label: 'Reports', icon: 'chart' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'billing', label: 'Billing', icon: 'card' },
] as const

export type PageId = typeof navigation[number]['id'] | 'onboarding'

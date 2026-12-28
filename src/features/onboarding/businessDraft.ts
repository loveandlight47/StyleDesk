export type BusinessDraft = {
  businessName: string
  category: string
  country: string
  currency: string
  timeZone: string
  address: string
}

export const initialBusinessDraft: BusinessDraft = {
  businessName: '',
  category: '',
  country: 'Nigeria',
  currency: 'NGN',
  timeZone: 'Africa/Lagos',
  address: '',
}

export const businessCategories = [
  'Unisex salon', 'Barbershop', 'Nail studio', 'Spa',
  'Beauty studio', 'Hair and wig business', 'Other',
]

export function draftIsComplete(draft: BusinessDraft): boolean {
  return Object.values(draft).every(value => value.trim().length > 0)
}

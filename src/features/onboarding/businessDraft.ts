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
  return validateBusinessDraft(draft) === null
}

export function validateBusinessDraft(draft: BusinessDraft): string | null {
  if (!Object.values(draft).every(value => value.trim().length > 0)) return 'Please complete all business details.'
  if (!/^[A-Z]{3}$/.test(draft.currency)) return 'Enter a three-letter currency code.'
  try { new Intl.DateTimeFormat('en', { timeZone: draft.timeZone }).format() }
  catch { return 'Enter a valid time zone, such as Africa/Lagos.' }
  return null
}

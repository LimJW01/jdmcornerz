// Shared choices and limits for car listings.

export const MAX_PHOTOS = 8
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024 // 5 MB
export const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const CAR_BRANDS = [
  'Toyota',
  'Nissan',
  'Honda',
  'Mazda',
  'Mitsubishi',
  'Subaru',
  'Suzuki',
  'Daihatsu',
  'Lexus',
  'Isuzu',
  'Other',
]

export const TRANSMISSIONS = [
  { value: 'manual', label: 'Manual' },
  { value: 'automatic', label: 'Automatic' },
]

export const SELLER_TYPES = {
  dealer: 'Dealer',
  individual: 'Private seller',
}

export const MALAYSIAN_STATES = [
  'Johor',
  'Kedah',
  'Kelantan',
  'Kuala Lumpur',
  'Labuan',
  'Melaka',
  'Negeri Sembilan',
  'Pahang',
  'Penang',
  'Perak',
  'Perlis',
  'Putrajaya',
  'Sabah',
  'Sarawak',
  'Selangor',
  'Terengganu',
]

export const REPORT_REASONS = [
  { value: 'scam', label: 'Looks like a scam' },
  { value: 'fake_listing', label: 'Fake listing or photos' },
  { value: 'already_sold', label: 'Car is already sold' },
  { value: 'wrong_information', label: 'Wrong information' },
  { value: 'other', label: 'Other' },
]

export function transmissionLabel(value) {
  return TRANSMISSIONS.find((t) => t.value === value)?.label ?? value
}

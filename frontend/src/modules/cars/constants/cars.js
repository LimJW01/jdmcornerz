// Shared choices for car listings. (Photo rules are in shared/constants/photos.js.)

// Car brands sold or driven in Malaysia, grouped by the brand's home country (Japan first,
// as this is a JDM site, then Malaysia, then A to Z, and "Other" last). Brands are A to Z inside
// each country.
// Used as dropdown / chip options: each group shows as a small heading.
export const CAR_BRAND_OPTIONS = [
  {
    group: 'Japan',
    options: [
      'Daihatsu',
      'Honda',
      'Infiniti',
      'Isuzu',
      'Lexus',
      'Mazda',
      'Mitsubishi',
      'Nissan',
      'Subaru',
      'Suzuki',
      'Toyota',
    ],
  },
  { group: 'Malaysia', options: ['Perodua', 'Proton'] },
  {
    group: 'China',
    options: [
      'BYD',
      'Chery',
      'Denza',
      'GAC',
      'Geely',
      'GWM',
      'Jaecoo',
      'Leapmotor',
      'Neta',
      'Omoda',
      'Xpeng',
      'Zeekr',
    ],
  },
  { group: 'France', options: ['Citroën', 'Peugeot', 'Renault'] },
  {
    group: 'Germany',
    options: ['Audi', 'BMW', 'Mercedes-Benz', 'Mini', 'Porsche', 'Smart', 'Volkswagen'],
  },
  {
    group: 'Italy',
    options: ['Abarth', 'Alfa Romeo', 'Ferrari', 'Fiat', 'Lamborghini', 'Maserati'],
  },
  { group: 'South Korea', options: ['Genesis', 'Hyundai', 'Kia', 'KGM SsangYong'] },
  { group: 'Sweden', options: ['Polestar', 'Volvo'] },
  {
    group: 'United Kingdom',
    options: [
      'Aston Martin',
      'Bentley',
      'Jaguar',
      'Land Rover',
      'Lotus',
      'McLaren',
      'MG',
      'Rolls-Royce',
    ],
  },
  { group: 'United States', options: ['Cadillac', 'Chevrolet', 'Ford', 'Jeep', 'Tesla'] },
  { group: 'Other', options: ['Other'] },
]

// The years a car can be from (next year's models are already sold this year).
export const CAR_YEARS = { oldest: 1950, newest: new Date().getFullYear() + 1 }

export const TRANSMISSIONS = [
  { value: 'manual', label: 'Manual' },
  { value: 'automatic', label: 'Automatic' },
]

// Malaysia's 13 states and 3 federal territories, grouped by region (A to Z inside each).
export const MALAYSIAN_STATE_OPTIONS = [
  { group: 'Central', options: ['Kuala Lumpur', 'Putrajaya', 'Selangor'] },
  { group: 'Northern', options: ['Kedah', 'Penang', 'Perak', 'Perlis'] },
  { group: 'Southern', options: ['Johor', 'Melaka', 'Negeri Sembilan'] },
  { group: 'East Coast', options: ['Kelantan', 'Pahang', 'Terengganu'] },
  { group: 'East Malaysia (Borneo)', options: ['Labuan', 'Sabah', 'Sarawak'] },
]

export const REPORT_REASONS = [
  { value: 'scam', label: 'Looks like a scam' },
  { value: 'fake_listing', label: 'Fake listing or photos' },
  { value: 'already_sold', label: 'Car is already sold' },
  { value: 'wrong_information', label: 'Wrong information' },
  { value: 'other', label: 'Other' },
]

export function reportReasonLabel(value) {
  return REPORT_REASONS.find((reason) => reason.value === value)?.label ?? value
}

export function transmissionLabel(value) {
  return TRANSMISSIONS.find((t) => t.value === value)?.label ?? value
}

// The orders the "Cars for sale" list can be sorted in (the first is the default).
export const CAR_LISTING_SORTS = [
  {
    value: 'newest',
    label: 'Newest first',
    compare: (a, b) => b.createdAt.localeCompare(a.createdAt),
  },
  { value: 'price_low', label: 'Price: low to high', compare: (a, b) => a.price - b.price },
  { value: 'price_high', label: 'Price: high to low', compare: (a, b) => b.price - a.price },
  { value: 'year_new', label: 'Year: newest car', compare: (a, b) => b.year - a.year },
  { value: 'mileage_low', label: 'Mileage: lowest', compare: (a, b) => a.mileageKm - b.mileageKm },
]

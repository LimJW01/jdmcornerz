// Shared choices for business applications (a car owner asking to become a workshop, a dealer or a
// car service).
import { CarFront, ClipboardCheck, Wrench } from 'lucide-vue-next'

// The values match the "business_type" column, and the account's role once approved.
//   dashboard  the page (route name) where that kind of business starts
export const BUSINESS_TYPES = [
  { value: 'workshop', label: 'Workshop', icon: Wrench, dashboard: 'workshop-dashboard' },
  { value: 'dealer', label: 'Car dealer', icon: CarFront, dashboard: 'my-car-listings' },
  { value: 'service', label: 'Car service', icon: ClipboardCheck, dashboard: 'service-dashboard' },
]

// What a workshop can say it specialises in.
export const WORKSHOP_SPECIALTIES = [
  'Servicing',
  'Engine rebuild',
  'Rotary rebuild',
  'Turbo & tuning',
  'Engine swap',
  'VTEC / B-series',
  'Gearbox',
  'Clutch & LSD',
  'Suspension',
  'ECU / wiring',
  'Restoration',
  'Bodywork & paint',
]

// "tone" decides the badge colour, the same way as BOOKING_STATUS in modules/workshops/constants/bookings.js.
export const APPLICATION_STATUS = {
  pending: { label: 'Waiting for review', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
  rejected: { label: 'Not approved', tone: 'danger' },
}

export function businessType(value) {
  return BUSINESS_TYPES.find((type) => type.value === value)
}

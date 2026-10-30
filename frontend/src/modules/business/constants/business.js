// Shared choices for business applications (a car owner asking to become a workshop or dealer).

export const BUSINESS_TYPES = [
  { value: 'workshop', label: 'Workshop' },
  { value: 'dealer', label: 'Car dealer' },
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

export function businessTypeLabel(value) {
  return BUSINESS_TYPES.find((type) => type.value === value)?.label ?? value
}

// Shared settings for car rentals, so every page describes them the same way.
// (The database checks the same limits: see the create_car_rentals migration.)

export const MAX_RENTAL_DAYS = 30

// An offer can be at most this much below the listed price (0.5 = 50% off).
export const MAX_OFFER_DISCOUNT = 0.5

// Ready-made lengths on the booking form, and ready-made offers below the listed price.
export const RENTAL_DURATIONS = [
  { days: 1, label: '1 day' },
  { days: 2, label: '2 days' },
  { days: 3, label: '3 days' },
  { days: 7, label: '1 week' },
]
export const OFFER_DISCOUNTS = [10, 15, 20]

export const DEFAULT_PICKUP_TIME = '10:00'

export const SEAT_OPTIONS = [2, 4, 5, 7, 8].map((seats) => ({
  value: seats,
  label: `${seats} seats`,
}))

// "tone" decides the badge colour: success (green), warning (yellow), danger (red), muted (grey).
export const RENTAL_BOOKING_STATUS = {
  pending: { label: 'Waiting for owner', tone: 'warning' },
  accepted: { label: 'Accepted', tone: 'success' },
  rejected: { label: 'Declined', tone: 'danger' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
}

export const RENTAL_CAR_SORTS = [
  {
    value: 'newest',
    label: 'Newest first',
    compare: (a, b) => b.createdAt.localeCompare(a.createdAt),
  },
  {
    value: 'price_low',
    label: 'Price: low to high',
    compare: (a, b) => a.dailyRate - b.dailyRate,
  },
  {
    value: 'price_high',
    label: 'Price: high to low',
    compare: (a, b) => b.dailyRate - a.dailyRate,
  },
  { value: 'year_new', label: 'Year: newest car', compare: (a, b) => b.year - a.year },
]

// The tabs of the My rentals page; `?tab=` in the address opens one directly.
export const MY_RENTALS_TABS = [
  { value: 'requests', label: 'Requests' },
  { value: 'cars', label: 'My cars' },
  { value: 'trips', label: 'My trips' },
]

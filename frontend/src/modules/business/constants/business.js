// Shared choices for business applications (a car owner asking to become a workshop, a dealer or a
// car service).
import { CarFront, ClipboardCheck, Wrench } from 'lucide-vue-next'
import { t } from '@/shared/composables/useLanguage'

// The values match the "business_type" column, and the account's role once approved.
//   dashboard  the page (route name) where that kind of business starts
export const BUSINESS_TYPES = [
  {
    value: 'workshop',
    get label() {
      return t('Workshop')
    },
    icon: Wrench,
    dashboard: 'workshop-dashboard',
  },
  {
    value: 'dealer',
    get label() {
      return t('Car dealer')
    },
    icon: CarFront,
    dashboard: 'my-car-listings',
  },
  {
    value: 'service',
    get label() {
      return t('Car service')
    },
    icon: ClipboardCheck,
    dashboard: 'service-dashboard',
  },
]

// "tone" decides the badge colour, the same way as BOOKING_STATUS in modules/workshops/constants/bookings.js.
export const APPLICATION_STATUS = {
  pending: {
    get label() {
      return t('Waiting for review')
    },
    tone: 'warning',
  },
  approved: {
    get label() {
      return t('Approved')
    },
    tone: 'success',
  },
  rejected: {
    get label() {
      return t('Not approved')
    },
    tone: 'danger',
  },
}

export function businessType(value) {
  return BUSINESS_TYPES.find((type) => type.value === value)
}

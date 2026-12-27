import { t } from '@/shared/composables/useLanguage'

// Shared labels for bookings, so every page describes them the same way.

// The times a workshop booking can start, grouped for the time slot picker. 1 pm is lunch.
// The database stores the exact time (bookings.preferred_time).
export const WORKSHOP_TIME_SLOTS = [
  {
    get group() {
      return t('Morning')
    },
    times: ['09:00', '10:00', '11:00', '12:00'],
  },
  {
    get group() {
      return t('Afternoon')
    },
    times: ['14:00', '15:00', '16:00', '17:00'],
  },
  {
    get group() {
      return t('Evening')
    },
    times: ['18:00'],
  },
]

// "tone" decides the badge colour: success (green), warning (yellow), danger (red), muted (grey).
export const BOOKING_STATUS = {
  pending: {
    get label() {
      return t('Pending')
    },
    tone: 'warning',
  },
  confirmed: {
    get label() {
      return t('Confirmed')
    },
    tone: 'success',
  },
  rescheduled: {
    get label() {
      return t('New time proposed')
    },
    tone: 'warning',
  },
  declined: {
    get label() {
      return t('Declined')
    },
    tone: 'danger',
  },
  cancelled: {
    get label() {
      return t('Cancelled')
    },
    tone: 'muted',
  },
  completed: {
    get label() {
      return t('Completed')
    },
    tone: 'success',
  },
}

// A customer can cancel a booking until the workshop has declined it or the service is done.
export const CANCELLABLE_STATUSES = ['pending', 'confirmed', 'rescheduled']

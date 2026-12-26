import { daysUntil } from '@/shared/utils/dates'

// Shared labels for bookings, so every page describes them the same way.

// The times a workshop booking can start, grouped for the time slot picker. 1 pm is lunch.
// The database stores the exact time (bookings.preferred_time).
export const WORKSHOP_TIME_SLOTS = [
  { group: 'Morning', times: ['09:00', '10:00', '11:00', '12:00'] },
  { group: 'Afternoon', times: ['14:00', '15:00', '16:00', '17:00'] },
  { group: 'Evening', times: ['18:00'] },
]

// "tone" decides the badge colour: success (green), warning (yellow), danger (red), muted (grey).
export const BOOKING_STATUS = {
  pending: { label: 'Pending', tone: 'warning' },
  confirmed: { label: 'Confirmed', tone: 'success' },
  rescheduled: { label: 'New time proposed', tone: 'warning' },
  declined: { label: 'Declined', tone: 'danger' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
  completed: { label: 'Completed', tone: 'success' },
}

// A customer can cancel a booking until the workshop has declined it or the service is done.
export const CANCELLABLE_STATUSES = ['pending', 'confirmed', 'rescheduled']

// The sections of the workshop dashboard: today's jobs come first, then what is late or needs an
// answer.
export const BOOKING_DASHBOARD_GROUPS = [
  {
    title: 'Today',
    statuses: ['confirmed'],
    only: (booking) => daysUntil(booking.preferredDate) === 0,
    emptyText: 'Nothing booked for today.',
  },
  {
    title: 'Overdue',
    statuses: ['confirmed'],
    only: (booking) => daysUntil(booking.preferredDate) < 0,
    hint: 'The day has passed, but these are not marked as completed yet.',
  },
  { title: 'New requests', statuses: ['pending'] },
  { title: 'Waiting for the customer', statuses: ['rescheduled'] },
  {
    title: 'Coming up',
    statuses: ['confirmed'],
    only: (booking) => daysUntil(booking.preferredDate) > 0,
  },
  {
    title: 'Done and closed',
    statuses: ['completed', 'declined', 'cancelled'],
    newestFirst: true,
  },
]

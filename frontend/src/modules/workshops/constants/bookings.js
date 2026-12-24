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

// The sections of the workshop dashboard: requests that need an answer come first.
export const BOOKING_DASHBOARD_GROUPS = [
  { title: 'Needs your answer', statuses: ['pending'] },
  { title: 'Waiting for the customer', statuses: ['rescheduled'] },
  { title: 'Confirmed', statuses: ['confirmed'] },
  {
    title: 'Done and closed',
    statuses: ['completed', 'declined', 'cancelled'],
    newestFirst: true,
  },
]

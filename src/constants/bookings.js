// Shared labels for bookings, so every page describes them the same way.

export const TIME_SLOTS = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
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

export function slotLabel(value) {
  return TIME_SLOTS.find((slot) => slot.value === value)?.label ?? value
}

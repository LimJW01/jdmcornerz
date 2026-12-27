// The time slots in use at a workshop on one day, earliest first: [{ time: '10:00', booking }].
// A suggested new time holds its slot until the customer answers, the same as in the database
// (workshop_taken_times).
export function bookedSlotsOn(bookings, day) {
  return bookings
    .map((booking) =>
      booking.status === 'rescheduled'
        ? { date: booking.proposedDate, time: booking.proposedTime, booking }
        : { date: booking.preferredDate, time: booking.preferredTime, booking },
    )
    .filter(
      ({ date, booking }) => date === day && !['declined', 'cancelled'].includes(booking.status),
    )
    .sort((a, b) => a.time.localeCompare(b.time))
}

// Whether the workshop and the customer agreed on the time, so the job goes ahead (or is done).
export const isAgreed = (booking) => ['confirmed', 'completed'].includes(booking.status)

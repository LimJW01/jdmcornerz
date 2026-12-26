// Links that open another app with the details filled in (maps, WhatsApp, calendar).

// Google Maps searching for a place, e.g. "Petronas Bukit Jalil, Bukit Jalil, Kuala Lumpur".
export function toMapsLink(place) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
}

// WhatsApp with a message ready to send; the person picks who gets it.
export function toWhatsAppShareLink(message) {
  return `https://wa.me/?text=${encodeURIComponent(message)}`
}

// A timestamp as Google Calendar wants it: "20261104T133000Z" (UTC).
function toCalendarTime(date) {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
}

// Google Calendar with a new event already filled in; the person only presses Save.
export function toGoogleCalendarLink({ title, startsAt, hours, location, details = '' }) {
  const start = new Date(startsAt)
  const end = new Date(start.getTime() + hours * 60 * 60 * 1000)
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${toCalendarTime(start)}/${toCalendarTime(end)}`,
    location,
    details,
  })
  return `https://calendar.google.com/calendar/render?${params}`
}

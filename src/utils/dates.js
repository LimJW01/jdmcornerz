// Small date calculations. (Turning dates into text for people to read is in format.js.)

const MS_PER_DAY = 24 * 60 * 60 * 1000

// Today's date as "YYYY-MM-DD" in the visitor's own time zone (used for date pickers).
export function todayIsoDate() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

// How many days from today until a "YYYY-MM-DD" date: 0 = today, negative = already passed.
export function daysUntil(isoDate) {
  const today = new Date(`${todayIsoDate()}T00:00:00`)
  const target = new Date(`${isoDate}T00:00:00`)
  return Math.round((target - today) / MS_PER_DAY)
}

// A timestamp written the way a "date and time" field expects it: "2026-11-08T21:00",
// in the visitor's own time zone.
export function toDateTimeInputValue(timestamp) {
  const date = new Date(timestamp)
  const pad = (number) => String(number).padStart(2, '0')
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  )
}

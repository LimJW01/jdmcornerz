// Small date calculations. (Turning dates into text for people to read is in format.js.)

const MS_PER_DAY = 24 * 60 * 60 * 1000

const pad = (number) => String(number).padStart(2, '0')

// A date written as "YYYY-MM-DD" in the visitor's own time zone (the format date pickers use).
export function toIsoDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// Today's date as "YYYY-MM-DD".
export function todayIsoDate() {
  return toIsoDate(new Date())
}

// A "YYYY-MM-DD" date moved forward (or back, with a negative number) by some days.
export function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00`)
  date.setDate(date.getDate() + days)
  return toIsoDate(date)
}

// A "YYYY-MM-DD" date moved forward by whole months, e.g. a year after a road tax expiry.
// (31 Jan + 1 month becomes the last day of February, not 3 March.)
export function addMonths(isoDate, months) {
  const date = new Date(`${isoDate}T00:00:00`)
  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + months)
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  date.setDate(Math.min(day, lastDay))
  return toIsoDate(date)
}

// How many days from today until a "YYYY-MM-DD" date: 0 = today, negative = already passed.
export function daysUntil(isoDate) {
  const today = new Date(`${todayIsoDate()}T00:00:00`)
  const target = new Date(`${isoDate}T00:00:00`)
  return Math.round((target - today) / MS_PER_DAY)
}

// A date from a date picker and a time from a time picker ("2026-11-06", "10:00") as one moment,
// in the visitor's own time zone. Returns a Date.
export function combineDateAndTime(isoDate, time) {
  return new Date(`${isoDate}T${time}:00`)
}

// How many days a rental from one moment to another is charged: every started 24 hours counts.
// (The database counts the same way.)
export function chargedDays(start, end) {
  return Math.ceil((end - start) / MS_PER_DAY)
}

// The time of day of a timestamp as "21:00", in the visitor's own time zone.
export function toTimeOfDay(timestamp) {
  const date = new Date(timestamp)
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

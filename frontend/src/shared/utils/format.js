import { t, useLanguage } from '@/shared/composables/useLanguage'

const { locale } = useLanguage()

// Turns 18500 into "RM 18,500".
export function formatPrice(amount) {
  return `RM ${amount.toLocaleString('en-MY')}`
}

// Turns 85000 into "85,000 km".
export function formatMileage(km) {
  return `${km.toLocaleString('en-MY')} km`
}

// Turns a date ("2026-11-05") or a database timestamp ("2026-11-05T09:30:00+00:00")
// into "Thu, 5 Nov 2026". A plain date stays that day everywhere; a timestamp becomes the day it
// was in the visitor's own time zone.
export function formatDate(isoDate) {
  const isPlainDate = isoDate.length === 10
  return new Date(isPlainDate ? `${isoDate}T00:00:00` : isoDate).toLocaleDateString(locale.value, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// Turns a database timestamp into "Sat, 8 Nov 2026, 9:00 pm" in the visitor's own time zone.
export function formatDateTime(timestamp) {
  return new Date(timestamp).toLocaleString(locale.value, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

// Turns a timestamp (or a Date) into "Fri, 6 Nov, 10:00 am": short, for times in the coming weeks.
export function formatDayAndTime(timestamp) {
  return new Date(timestamp).toLocaleString(locale.value, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

// Turns a database timestamp into how long ago it was: "Just now", "5 min ago", "3 h ago",
// "Yesterday", "4 days ago", then the date ("Thu, 5 Nov 2026").
export function formatTimeAgo(timestamp) {
  const minutes = Math.floor((Date.now() - new Date(timestamp)) / 60000)
  if (minutes < 1) return t('Just now')
  if (minutes < 60) return t('{minutes} min ago', { minutes })
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return t('{hours} h ago', { hours })
  const days = Math.floor(hours / 24)
  if (days === 1) return t('Yesterday')
  if (days < 7) return t('{days} days ago', { days })
  return formatDate(timestamp)
}

// Turns a time of day ("21:05") into "9:05 pm".
export function formatTimeOfDay(time) {
  return formatTime(new Date(`2000-01-01T${time}:00`))
}

// Turns a timestamp (or a Date) into its time in the visitor's own time zone: "9:05 pm".
export function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString(locale.value, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

// A monogram from the first two words of a name, e.g. "Rotary Garage KL" becomes "RG".
export function toInitials(name) {
  return name
    .split(/\s+/)
    .filter((word) => /[a-z0-9]/i.test(word))
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

// Turns 1 into "1 review" and 3 into "3 reviews".
export function formatReviewCount(count) {
  return t(count === 1 ? '{count} review' : '{count} reviews', { count })
}

// Turns a timestamp into "Oct 2026", e.g. for "Member since Oct 2026".
export function formatMonthYear(timestamp) {
  return new Date(timestamp).toLocaleDateString(locale.value, { month: 'short', year: 'numeric' })
}

// Keeps names such as "GT-R" and "V-Spec" on one line by using hyphens that never break.
export function keepHyphens(text) {
  return text.replaceAll('-', '\u2011')
}

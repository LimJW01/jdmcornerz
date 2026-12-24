import { addDays, toIsoDate, todayIsoDate } from '@/shared/utils/dates'

const RENEW_EARLY_DAYS = 7

// True once something's `expiresAt` date has passed.
// Car listings expire 60 days after posting and are then hidden from other visitors.
export function isExpired(item) {
  return new Date(item.expiresAt) < new Date()
}

// True when the seller should be offered to renew: in the last week, and after it expired.
export function canRenew(item) {
  return toIsoDate(new Date(item.expiresAt)) <= addDays(todayIsoDate(), RENEW_EARLY_DAYS)
}

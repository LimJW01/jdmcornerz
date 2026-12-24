import { daysUntil, toIsoDate } from '@/shared/utils/dates'

// How many days until a meet: 0 = today, negative = it already happened.
export function daysUntilMeet(meet) {
  return daysUntil(toIsoDate(new Date(meet.startsAt)))
}

import { Flag, Mountain, Trophy, Users } from 'lucide-vue-next'
import { t } from '@/shared/composables/useLanguage'

// Shared choices for car meets & events.

// The values match the "meet_type" column in the database. Each kind has its own icon.
export const MEET_TYPES = [
  {
    value: 'car_meet',
    get label() {
      return t('Car meet')
    },
    icon: Users,
  },
  {
    value: 'touge_run',
    get label() {
      return t('Touge run')
    },
    icon: Mountain,
  },
  {
    value: 'track_day',
    get label() {
      return t('Track day')
    },
    icon: Flag,
  },
  {
    value: 'car_show',
    get label() {
      return t('Car show')
    },
    icon: Trophy,
  },
]

// How long a meet is assumed to last, for "Add to calendar" (the database only stores the start).
export const MEET_LENGTH_HOURS = 3

export function meetTypeLabel(value) {
  return MEET_TYPES.find((type) => type.value === value)?.label ?? value
}

export function meetTypeIcon(value) {
  return MEET_TYPES.find((type) => type.value === value)?.icon ?? Users
}

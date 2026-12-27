// Shared choices for workshops.
import {
  Cog,
  Cpu,
  Disc,
  Gauge,
  Hammer,
  History,
  MoveVertical,
  Repeat,
  SprayCan,
  Triangle,
  Wrench,
  Zap,
} from 'lucide-vue-next'
import { t, translatable } from '@/shared/composables/useLanguage'

// What a workshop can specialise in, and how each specialty is shown: an icon, and the car part on
// the workshop's card (PartRender.vue).
const SPECIALTY_LOOKS = {
  [translatable('Servicing')]: { icon: Wrench, part: 'spark-plug' },
  [translatable('Engine rebuild')]: { icon: Hammer, part: 'piston' },
  [translatable('Rotary rebuild')]: { icon: Triangle, part: 'rotor' }, // the rotor's shape
  [translatable('Turbo & tuning')]: { icon: Gauge, part: 'gauge' },
  [translatable('Engine swap')]: { icon: Repeat, part: 'piston' },
  [translatable('VTEC / B-series')]: { icon: Zap, part: 'piston' },
  [translatable('Gearbox')]: { icon: Cog, part: 'gears' },
  [translatable('Clutch & LSD')]: { icon: Disc, part: 'gears' },
  [translatable('Suspension')]: { icon: MoveVertical, part: 'coilover' },
  [translatable('ECU / wiring')]: { icon: Cpu, part: 'spark-plug' },
  [translatable('Restoration')]: { icon: History, part: 'steering-wheel' },
  [translatable('Bodywork & paint')]: { icon: SprayCan, part: 'headlight' },
}

// The names, as choices in a form.
export const WORKSHOP_SPECIALTIES = Object.keys(SPECIALTY_LOOKS)

// A workshop is shown by its first specialty that we know, or as a general one if there is none.
export function workshopLook({ specialties }) {
  const main = specialties.find((name) => SPECIALTY_LOOKS[name])
  return { main, ...(SPECIALTY_LOOKS[main] ?? { icon: Wrench, part: 'wheel' }) }
}

// The orders the workshop list can be sorted in (the first is the default).
// A workshop without reviews yet has no rating, so it counts as 0.
export const WORKSHOP_SORTS = [
  {
    value: 'top_rated',
    get label() {
      return t('Top rated')
    },
    compare: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.reviewCount - a.reviewCount,
  },
  {
    value: 'most_reviews',
    get label() {
      return t('Most reviews')
    },
    compare: (a, b) => b.reviewCount - a.reviewCount,
  },
  {
    value: 'name',
    get label() {
      return t('Name A to Z')
    },
    compare: (a, b) => a.name.localeCompare(b.name),
  },
]

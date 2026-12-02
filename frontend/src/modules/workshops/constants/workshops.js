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

// The icon for each specialty (the list is WORKSHOP_SPECIALTIES in modules/business/constants).
// A workshop card shows the icon of its first specialty.
const SPECIALTY_ICONS = {
  Servicing: Wrench,
  'Engine rebuild': Hammer,
  'Rotary rebuild': Triangle, // the rotor's shape
  'Turbo & tuning': Gauge,
  'Engine swap': Repeat,
  'VTEC / B-series': Zap,
  Gearbox: Cog,
  'Clutch & LSD': Disc,
  Suspension: MoveVertical,
  'ECU / wiring': Cpu,
  Restoration: History,
  'Bodywork & paint': SprayCan,
}

// A workshop's icon: its first specialty's, or a wrench if it has none we know.
export function workshopIcon(workshop) {
  const known = (workshop.specialties ?? []).find((s) => SPECIALTY_ICONS[s])
  return SPECIALTY_ICONS[known] ?? Wrench
}

// The orders the workshop list can be sorted in (the first is the default).
// A workshop without reviews yet has no rating, so it counts as 0.
export const WORKSHOP_SORTS = [
  {
    value: 'top_rated',
    label: 'Top rated',
    compare: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.reviewCount - a.reviewCount,
  },
  {
    value: 'most_reviews',
    label: 'Most reviews',
    compare: (a, b) => b.reviewCount - a.reviewCount,
  },
  { value: 'name', label: 'Name A to Z', compare: (a, b) => a.name.localeCompare(b.name) },
]

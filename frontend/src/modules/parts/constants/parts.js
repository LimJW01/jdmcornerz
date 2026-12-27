import { t } from '@/shared/composables/useLanguage'

// Shared choices for parts for sale.

// What kind of part it is. The values match the "category" column in the database; `model` (from
// PartRender.vue) stands in for a missing photo.
export const PART_CATEGORIES = [
  {
    value: 'half_cut',
    get label() {
      return t('Half-cut')
    },
    model: 'half-cut',
  },
  {
    value: 'engine',
    get label() {
      return t('Engine')
    },
    model: 'piston',
  },
  {
    value: 'gearbox',
    get label() {
      return t('Gearbox')
    },
    model: 'gears',
  },
  {
    value: 'suspension',
    get label() {
      return t('Suspension')
    },
    model: 'coilover',
  },
  {
    value: 'body',
    get label() {
      return t('Body panels')
    },
    model: 'headlight',
  },
  {
    value: 'interior',
    get label() {
      return t('Interior')
    },
    model: 'steering-wheel',
  },
  {
    value: 'wheels',
    get label() {
      return t('Wheels & tyres')
    },
    model: 'wheel',
  },
  {
    value: 'electrical',
    get label() {
      return t('Electrical & ECU')
    },
    model: 'spark-plug',
  },
  {
    value: 'other',
    get label() {
      return t('Other')
    },
    model: 'disc',
  },
]

export function partCategoryLabel(value) {
  return PART_CATEGORIES.find((category) => category.value === value)?.label ?? value
}

// The orders the parts list can be sorted in (the first is the default).
export const PART_LISTING_SORTS = [
  {
    value: 'newest',
    get label() {
      return t('Newest first')
    },
    compare: (a, b) => b.createdAt.localeCompare(a.createdAt),
  },
  {
    value: 'price_low',
    get label() {
      return t('Price: low to high')
    },
    compare: (a, b) => a.price - b.price,
  },
  {
    value: 'price_high',
    get label() {
      return t('Price: high to low')
    },
    compare: (a, b) => b.price - a.price,
  },
]

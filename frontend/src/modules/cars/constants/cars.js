import { t } from '@/shared/composables/useLanguage'

// Choices for cars for sale. (Brands, years and transmissions are in shared/constants/carOptions.js.)

// The orders the "Cars for sale" list can be sorted in (the first is the default).
export const CAR_LISTING_SORTS = [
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
  {
    value: 'year_new',
    get label() {
      return t('Year: newest car')
    },
    compare: (a, b) => b.year - a.year,
  },
  {
    value: 'mileage_low',
    get label() {
      return t('Mileage: lowest')
    },
    compare: (a, b) => a.mileageKm - b.mileageKm,
  },
]

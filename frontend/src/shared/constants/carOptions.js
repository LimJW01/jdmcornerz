import { t, translatable } from '@/shared/composables/useLanguage'
// What a car can be: choices used wherever a car is sold, repaired or looked for.

// Car brands sold or driven in Malaysia, grouped by the brand's home country (Japan first,
// as this is a JDM site, then Malaysia, then A to Z, and "Other" last). Brands are A to Z inside
// each country.
// Used as dropdown / chip options: each group shows as a small heading.
export const CAR_BRAND_OPTIONS = [
  {
    get group() {
      return t('Japan')
    },
    options: [
      'Daihatsu',
      'Honda',
      'Infiniti',
      'Isuzu',
      'Lexus',
      'Mazda',
      'Mitsubishi',
      'Nissan',
      'Subaru',
      'Suzuki',
      'Toyota',
    ],
  },
  {
    get group() {
      return t('Malaysia')
    },
    options: ['Perodua', 'Proton'],
  },
  {
    get group() {
      return t('China')
    },
    options: [
      'BYD',
      'Chery',
      'Denza',
      'GAC',
      'Geely',
      'GWM',
      'Jaecoo',
      'Leapmotor',
      'Neta',
      'Omoda',
      'Xpeng',
      'Zeekr',
    ],
  },
  {
    get group() {
      return t('France')
    },
    options: ['Citroën', 'Peugeot', 'Renault'],
  },
  {
    get group() {
      return t('Germany')
    },
    options: ['Audi', 'BMW', 'Mercedes-Benz', 'Mini', 'Porsche', 'Smart', 'Volkswagen'],
  },
  {
    get group() {
      return t('Italy')
    },
    options: ['Abarth', 'Alfa Romeo', 'Ferrari', 'Fiat', 'Lamborghini', 'Maserati'],
  },
  {
    get group() {
      return t('South Korea')
    },
    options: ['Genesis', 'Hyundai', 'Kia', 'KGM SsangYong'],
  },
  {
    get group() {
      return t('Sweden')
    },
    options: ['Polestar', 'Volvo'],
  },
  {
    get group() {
      return t('United Kingdom')
    },
    options: [
      'Aston Martin',
      'Bentley',
      'Jaguar',
      'Land Rover',
      'Lotus',
      'McLaren',
      'MG',
      'Rolls-Royce',
    ],
  },
  {
    get group() {
      return t('United States')
    },
    options: ['Cadillac', 'Chevrolet', 'Ford', 'Jeep', 'Tesla'],
  },
  {
    get group() {
      return t('Other')
    },
    options: [translatable('Other')],
  },
]

// The years a car can be from (next year's models are already sold this year).
export const CAR_YEARS = { oldest: 1950, newest: new Date().getFullYear() + 1 }

export const TRANSMISSIONS = [
  {
    value: 'manual',
    get label() {
      return t('Manual')
    },
  },
  {
    value: 'automatic',
    get label() {
      return t('Automatic')
    },
  },
]

export function transmissionLabel(value) {
  return TRANSMISSIONS.find((t) => t.value === value)?.label ?? value
}

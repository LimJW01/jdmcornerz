import { t } from '@/shared/composables/useLanguage'

// Shared settings for "My garage".

// The three reminder dates each car can have. `field` is the name used in the site's code.
// Road tax and insurance are renewed (see RENEWAL_KINDS); the next service is just a date.
export const GARAGE_REMINDERS = [
  {
    field: 'roadTaxExpiry',
    get label() {
      return t('Road tax')
    },
  },
  {
    field: 'insuranceExpiry',
    get label() {
      return t('Insurance')
    },
  },
  {
    field: 'nextServiceDate',
    get label() {
      return t('Next service')
    },
  },
]

// A reminder turns yellow this many days before its date.
export const REMINDER_WARNING_DAYS = 30

// What can be renewed, matching the "kind" column of garage_renewals.
// Renewing itself happens on the official sites; the owner then records the new expiry date here.
export const RENEWAL_KINDS = {
  road_tax: {
    field: 'roadTaxExpiry',
    get label() {
      return t('Road tax')
    },
    get providerLabel() {
      return t('Renewed through')
    },
    get providerPlaceholder() {
      return t('e.g. MyEG, MyJPJ app, Pos Malaysia')
    },
    get hint() {
      return t(
        'Road tax can only be renewed while the car has valid insurance, so renew insurance first.',
      )
    },
    links: [
      { label: 'JPJ', href: 'https://www.jpj.gov.my' },
      { label: 'MyEG', href: 'https://www.myeg.com.my' },
    ],
  },
  insurance: {
    field: 'insuranceExpiry',
    get label() {
      return t('Insurance')
    },
    get providerLabel() {
      return t('Insurer')
    },
    get providerPlaceholder() {
      return t('e.g. Allianz, Etiqa, Takaful Malaysia')
    },
    get hint() {
      return t('Most policies run for one year. Your insurer or agent can renew it online.')
    },
    links: [],
  },
}

// Ready-made lengths for the new expiry date, counted from the old one.
export const RENEWAL_LENGTHS = [
  {
    months: 6,
    get label() {
      return t('6 months')
    },
  },
  {
    months: 12,
    get label() {
      return t('1 year')
    },
  },
]

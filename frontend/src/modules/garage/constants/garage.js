// Shared settings for "My garage".

// The three reminder dates each car can have. `field` is the name used in the site's code.
// Road tax and insurance are renewed (see RENEWAL_KINDS); the next service is just a date.
export const GARAGE_REMINDERS = [
  { field: 'roadTaxExpiry', label: 'Road tax', renewalKind: 'road_tax' },
  { field: 'insuranceExpiry', label: 'Insurance', renewalKind: 'insurance' },
  { field: 'nextServiceDate', label: 'Next service' },
]

// A reminder turns yellow this many days before its date.
export const REMINDER_WARNING_DAYS = 30

// What can be renewed, matching the "kind" column of garage_renewals.
// Renewing itself happens on the official sites; the owner then records the new expiry date here.
export const RENEWAL_KINDS = {
  road_tax: {
    field: 'roadTaxExpiry',
    label: 'Road tax',
    providerLabel: 'Renewed through',
    providerPlaceholder: 'e.g. MyEG, MyJPJ app, Pos Malaysia',
    hint: 'Road tax can only be renewed while the car has valid insurance, so renew insurance first.',
    links: [
      { label: 'JPJ', href: 'https://www.jpj.gov.my' },
      { label: 'MyEG', href: 'https://www.myeg.com.my' },
    ],
  },
  insurance: {
    field: 'insuranceExpiry',
    label: 'Insurance',
    providerLabel: 'Insurer',
    providerPlaceholder: 'e.g. Allianz, Etiqa, Takaful Malaysia',
    hint: 'Most policies run for one year. Your insurer or agent can renew it online.',
    links: [],
  },
}

// Ready-made lengths for the new expiry date, counted from the old one.
export const RENEWAL_LENGTHS = [
  { months: 6, label: '6 months' },
  { months: 12, label: '1 year' },
]

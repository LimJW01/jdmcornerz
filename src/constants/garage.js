// Shared settings for "My garage".

// The three reminder dates each car can have. `field` is the name used in the site's code.
export const GARAGE_REMINDERS = [
  { field: 'roadTaxExpiry', label: 'Road tax' },
  { field: 'insuranceExpiry', label: 'Insurance' },
  { field: 'nextServiceDate', label: 'Next service' },
]

// A reminder turns yellow this many days before its date.
export const REMINDER_WARNING_DAYS = 30

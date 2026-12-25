import { ClipboardCheck, Landmark, Route, ShieldCheck, Truck } from 'lucide-vue-next'

// Shared settings for car services (the "Services" tab in the top bar).
//
// `value` matches the "category" column of service_vendors.
// `part` is the picture on its tile (PartRender.vue).
// `officialLinks` are other companies' own websites, opened in a new tab: JDM Cornerz takes no
// bookings or payments in their name, it only points the way.
export const SERVICE_CATEGORIES = [
  {
    value: 'towing',
    label: 'Towing',
    icon: Truck,
    part: 'tow-truck',
    summary: 'Broken down or in an accident? A tow truck to your workshop, 24 hours.',
    tip: 'Most comprehensive policies include free towing up to a set distance. Check yours first.',
    officialLinks: [],
    partnerNote: '',
  },
  {
    value: 'road_tax',
    label: 'Road tax',
    icon: Landmark,
    part: 'road-tax',
    summary: 'Renew your road tax (LKM) and get it delivered or printed.',
    tip: 'Road tax needs valid insurance first, so renew insurance before road tax.',
    officialLinks: [
      { label: 'JPJ', href: 'https://www.jpj.gov.my' },
      { label: 'MyEG', href: 'https://www.myeg.com.my' },
    ],
    partnerNote: '',
  },
  {
    value: 'insurance',
    label: 'Insurance',
    icon: ShieldCheck,
    part: 'insurance',
    summary: 'Compare and renew car insurance, including modified and imported cars.',
    tip: 'Declare your modifications to the insurer, or a claim can be rejected.',
    officialLinks: [],
    partnerNote: '',
  },
  {
    value: 'inspection',
    label: 'Inspection',
    icon: ClipboardCheck,
    part: 'inspection',
    summary: 'Puspakom checks for ownership transfer and imports, or a full pre-purchase check.',
    tip: 'Buying used? A pre-purchase inspection costs little and can save you thousands.',
    officialLinks: [{ label: 'Puspakom', href: 'https://www.puspakom.com.my' }],
    partnerNote:
      'Selling your car? Carsome, myTukar and Carro inspect it for free when you sell to them.',
    partnerLinks: [
      { label: 'Carsome', href: 'https://www.carsome.my' },
      { label: 'myTukar', href: 'https://www.mytukar.com' },
      { label: 'Carro', href: 'https://carro.co/my' },
    ],
  },
  {
    value: 'jpj_runner',
    label: 'JPJ runner',
    icon: Route,
    part: 'papers',
    summary: 'A runner queues at JPJ for you: ownership transfer, number plates, licence renewal.',
    tip: 'Have your IC copy and the car grant ready; the runner will tell you what else is needed.',
    officialLinks: [{ label: 'JPJ', href: 'https://www.jpj.gov.my' }],
    partnerNote: '',
  },
]

export function serviceCategory(value) {
  return SERVICE_CATEGORIES.find((category) => category.value === value) ?? SERVICE_CATEGORIES[0]
}

// "tone" decides the badge colour: success (green), warning (yellow), danger (red), muted (grey).
export const SERVICE_APPOINTMENT_STATUS = {
  pending: { label: 'Waiting for vendor', tone: 'warning' },
  confirmed: { label: 'Confirmed', tone: 'success' },
  declined: { label: 'Declined', tone: 'danger' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
  completed: { label: 'Done', tone: 'success' },
}

// The sections of the service dashboard: requests that need an answer come first.
export const SERVICE_DASHBOARD_GROUPS = [
  { title: 'Needs your answer', statuses: ['pending'] },
  { title: 'Confirmed', statuses: ['confirmed'] },
  {
    title: 'Done and closed',
    statuses: ['completed', 'declined', 'cancelled'],
    newestFirst: true,
  },
]

// How an appointment is paid; the values match the "payment_method" column. A tow can also be
// claimed from the member's insurance. Online payment needs a payment provider (e.g. FPX), which
// is not set up yet, so it is shown as "coming soon".
const PAY_AT_SERVICE = {
  value: 'pay_at_service',
  label: 'Pay at the appointment',
  hint: 'Cash, card or DuitNow QR',
}
const PAY_TOW_DRIVER = { ...PAY_AT_SERVICE, label: 'Pay myself', hint: 'Pay the driver on arrival' }
const INSURANCE_CLAIM = {
  value: 'insurance_claim',
  label: 'Covered by my insurance',
  hint: 'The tow is claimed from your policy',
}
const PAY_ONLINE = {
  value: 'online',
  label: 'Pay online (FPX)',
  hint: 'Coming soon',
  disabled: true,
}

export function paymentMethodsFor(category) {
  return category === 'towing'
    ? [INSURANCE_CLAIM, PAY_TOW_DRIVER, PAY_ONLINE]
    : [PAY_AT_SERVICE, PAY_ONLINE]
}

export function paymentLabel(method) {
  return method === INSURANCE_CLAIM.value ? INSURANCE_CLAIM.label : PAY_AT_SERVICE.label
}

// What to do first when a car breaks down and is insured: the steps in the Services page panel.
export const INSURED_TOW_STEPS = [
  'Call the 24-hour roadside number on your policy or in your insurer’s app.',
  'Tell them where you are and what happened. Share your live location if you can.',
  'Their tow truck takes the car to a panel workshop, usually at no cost within the policy limit.',
]

export const DEFAULT_APPOINTMENT_TIME = '10:00'

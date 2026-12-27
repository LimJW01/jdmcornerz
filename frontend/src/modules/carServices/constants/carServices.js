import { ClipboardCheck, Landmark, Route, ShieldCheck, Truck } from 'lucide-vue-next'
import { t, translatable } from '@/shared/composables/useLanguage'

// Shared settings for car services (the "Services" tab in the top bar).
//
// `value` matches the "category" column of service_vendors.
// `part` is the picture on its tile (PartRender.vue).
// `officialLinks` are other companies' own websites, opened in a new tab: JDM Cornerz takes no
// bookings or payments in their name, it only points the way.
export const SERVICE_CATEGORIES = [
  {
    value: 'towing',
    get label() {
      return t('Towing')
    },
    icon: Truck,
    part: 'tow-truck',
    get summary() {
      return t('Broken down or in an accident? A tow truck to your workshop, 24 hours.')
    },
    get tip() {
      return t(
        'Most comprehensive policies include free towing up to a set distance. Check yours first.',
      )
    },
    officialLinks: [],
    partnerNote: '',
  },
  {
    value: 'road_tax',
    get label() {
      return t('Road tax')
    },
    icon: Landmark,
    part: 'road-tax',
    get summary() {
      return t('Renew your road tax (LKM) and get it delivered or printed.')
    },
    get tip() {
      return t('Road tax needs valid insurance first, so renew insurance before road tax.')
    },
    officialLinks: [
      { label: 'JPJ', href: 'https://www.jpj.gov.my' },
      { label: 'MyEG', href: 'https://www.myeg.com.my' },
    ],
    partnerNote: '',
  },
  {
    value: 'insurance',
    get label() {
      return t('Insurance')
    },
    icon: ShieldCheck,
    part: 'insurance',
    get summary() {
      return t('Compare and renew car insurance, including modified and imported cars.')
    },
    get tip() {
      return t('Declare your modifications to the insurer, or a claim can be rejected.')
    },
    officialLinks: [],
    partnerNote: '',
  },
  {
    value: 'inspection',
    get label() {
      return t('Inspection')
    },
    icon: ClipboardCheck,
    part: 'inspection',
    get summary() {
      return t('Puspakom checks for ownership transfer and imports, or a full pre-purchase check.')
    },
    get tip() {
      return t('Buying used? A pre-purchase inspection costs little and can save you thousands.')
    },
    officialLinks: [{ label: 'Puspakom', href: 'https://www.puspakom.com.my' }],
    get partnerNote() {
      return t(
        'Selling your car? Carsome, myTukar and Carro inspect it for free when you sell to them.',
      )
    },
    partnerLinks: [
      { label: 'Carsome', href: 'https://www.carsome.my' },
      { label: 'myTukar', href: 'https://www.mytukar.com' },
      { label: 'Carro', href: 'https://carro.co/my' },
    ],
  },
  {
    value: 'jpj_runner',
    get label() {
      return t('JPJ runner')
    },
    icon: Route,
    part: 'papers',
    get summary() {
      return t(
        'A runner queues at JPJ for you: ownership transfer, number plates, licence renewal.',
      )
    },
    get tip() {
      return t(
        'Have your IC copy and the car grant ready; the runner will tell you what else is needed.',
      )
    },
    officialLinks: [{ label: 'JPJ', href: 'https://www.jpj.gov.my' }],
    partnerNote: '',
  },
]

export function serviceCategory(value) {
  return SERVICE_CATEGORIES.find((category) => category.value === value) ?? SERVICE_CATEGORIES[0]
}

// "tone" decides the badge colour: success (green), warning (yellow), danger (red), muted (grey).
export const SERVICE_APPOINTMENT_STATUS = {
  pending: {
    get label() {
      return t('Waiting for vendor')
    },
    tone: 'warning',
  },
  confirmed: {
    get label() {
      return t('Confirmed')
    },
    tone: 'success',
  },
  declined: {
    get label() {
      return t('Declined')
    },
    tone: 'danger',
  },
  cancelled: {
    get label() {
      return t('Cancelled')
    },
    tone: 'muted',
  },
  completed: {
    get label() {
      return t('Done')
    },
    tone: 'success',
  },
}

// The sections of the service dashboard: requests that need an answer come first.
export const SERVICE_DASHBOARD_GROUPS = [
  {
    get title() {
      return t('Needs your answer')
    },
    statuses: ['pending'],
  },
  {
    get title() {
      return t('Confirmed')
    },
    statuses: ['confirmed'],
  },
  {
    get title() {
      return t('Done and closed')
    },
    statuses: ['completed', 'declined', 'cancelled'],
    newestFirst: true,
  },
]

// How an appointment is paid; the values match the "payment_method" column. A tow can also be
// claimed from the member's insurance. Online payment needs a payment provider (e.g. FPX), which
// is not set up yet, so it is shown as "coming soon".
const PAY_AT_SERVICE = {
  value: 'pay_at_service',
  get label() {
    return t('Pay at the appointment')
  },
  get hint() {
    return t('Cash, card or DuitNow QR')
  },
}
const PAY_TOW_DRIVER = {
  value: PAY_AT_SERVICE.value,
  get label() {
    return t('Pay myself')
  },
  get hint() {
    return t('Pay the driver on arrival')
  },
}
const INSURANCE_CLAIM = {
  value: 'insurance_claim',
  get label() {
    return t('Covered by my insurance')
  },
  get hint() {
    return t('The tow is claimed from your policy')
  },
}
const PAY_ONLINE = {
  value: 'online',
  get label() {
    return t('Pay online (FPX)')
  },
  get hint() {
    return t('Coming soon')
  },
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
  translatable('Call the 24-hour roadside number on your policy or in your insurer’s app.'),
  translatable('Tell them where you are and what happened. Share your live location if you can.'),
  translatable(
    'Their tow truck takes the car to a panel workshop, usually at no cost within the policy limit.',
  ),
]

export const DEFAULT_APPOINTMENT_TIME = '10:00'

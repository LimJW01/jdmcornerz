import { t } from '@/shared/composables/useLanguage'

// The steps and fees for changing the owner of a private car, checked against the sources below.
// JPJ and Puspakom change these from time to time: when they do, update the text, the fees and
// TRANSFER_CHECKED_ON together.
export const TRANSFER_CHECKED_ON = '2026-12-27'

// `loanOnly`: only when the buyer takes a bank loan. `link`: the page of this site that helps.
const servicesPage = (category) => ({ name: 'car-services', query: { category } })

export const TRANSFER_STEPS = [
  {
    id: 'check',
    get who() {
      return t('Buyer')
    },
    get title() {
      return t('Check the car against its papers')
    },
    get text() {
      return t(
        'See the original registration certificate (VOC or grant). The owner’s name must match the seller’s IC, and the plate, chassis and engine numbers must match the car.',
      )
    },
  },
  {
    id: 'clear',
    get who() {
      return t('Seller')
    },
    get title() {
      return t('Clear the car’s loan and summonses')
    },
    get text() {
      return t(
        'JPJ will not transfer a car that is blacklisted or that a bank still has a claim on. If the car has a loan, the seller settles it and the bank releases its claim first.',
      )
    },
  },
  {
    id: 'inspection',
    get who() {
      return t('Seller')
    },
    get title() {
      return t('Pass the transfer inspection (MV15)')
    },
    get text() {
      return t(
        'This used to be called B5. Book Puspakom at gicheck.my, or use another centre appointed by the Transport Ministry. The report is valid for 120 days; go by the date printed on it.',
      )
    },
    link: {
      get label() {
        return t('Find an inspection service')
      },
      to: servicesPage('inspection'),
    },
  },
  {
    id: 'loan',
    get who() {
      return t('Buyer')
    },
    get title() {
      return t('Get the loan approved, with a B7 inspection')
    },
    get text() {
      return t(
        'The bank needs a B7 (hire purchase) report as well as the MV15. Only Puspakom does the B7. Ask the bank who will submit the transfer: it also registers its own claim on the car.',
      )
    },
    loanOnly: true,
  },
  {
    id: 'insurance',
    get who() {
      return t('Buyer')
    },
    get title() {
      return t('Insure the car in your own name')
    },
    get text() {
      return t(
        'The seller’s policy does not cover you, and their no-claim discount stays with them. Declare any modifications.',
      )
    },
    link: {
      get label() {
        return t('Find car insurance')
      },
      to: servicesPage('insurance'),
    },
  },
  {
    id: 'transfer',
    get who() {
      return t('Both')
    },
    get title() {
      return t('Transfer the car with JPJ')
    },
    get text() {
      return t(
        'Online: the seller starts the transfer on JPJ’s portal, then the buyer confirms and pays within 7 days. Both need a verified JPJ account. At a JPJ counter: both come in person for a thumbprint, with ICs, the certificate, the MV15 report and form JPJK3. Foreigners must use the counter.',
      )
    },
    link: {
      get label() {
        return t('Find a JPJ runner')
      },
      to: servicesPage('jpj_runner'),
    },
  },
  {
    id: 'finish',
    get who() {
      return t('Buyer')
    },
    get title() {
      return t('Check that the car is yours before you drive')
    },
    get text() {
      return t(
        'The certificate should now show your name. Make sure the car has valid road tax, and renew it if not. Pay the seller the balance only once the transfer has gone through.',
      )
    },
    link: {
      get label() {
        return t('Renew road tax')
      },
      to: servicesPage('road_tax'),
    },
  },
]

// In Ringgit. Puspakom's fees include its RM 5 booking fee and 8% service tax.
export const TRANSFER_FEES = [
  {
    get label() {
      return t('JPJ transfer fee')
    },
    amount: 100,
  },
  {
    get label() {
      return t('MV15 inspection')
    },
    get note() {
      return t('RM {amount} + RM 5 booking + 8% tax', { amount: 30 })
    },
    amount: 37.8,
  },
  {
    get label() {
      return t('B7 inspection')
    },
    get note() {
      return t('RM {amount} + RM 5 booking + 8% tax', { amount: 60 })
    },
    amount: 70.2,
    loanOnly: true,
  },
]

export const TRANSFER_SOURCES = [
  {
    get label() {
      return t('JPJ transfer guide')
    },
    href: 'https://www.jpj.gov.my/en/guide-to-voluntary-transfer-of-ownership/',
  },
  {
    get label() {
      return t('Puspakom fees')
    },
    href: 'https://www.puspakom.com.my/inspection-types-fees/',
  },
]

import { CalendarDays, CarFront, Cog } from 'lucide-vue-next'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { formatDateTime, formatPrice } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// What can be reported. The keys match the kinds in backend/reports/listingReportService.js.
//   report     the link that opens the form
//   describe   the line about it on the admin's report card: price or time, who, and their phone
export const REPORT_KINDS = {
  car: {
    get report() {
      return t('Report this car')
    },
    get label() {
      return t('Car for sale')
    },
    icon: CarFront,
    routeName: 'car-listing-detail',
    bucket: PHOTO_BUCKETS.cars,
    describe: (car) => [formatPrice(car.price), car.sellerName, car.contactPhone],
  },
  part: {
    get report() {
      return t('Report this part')
    },
    get label() {
      return t('Part')
    },
    icon: Cog,
    routeName: 'part-listing-detail',
    bucket: PHOTO_BUCKETS.parts,
    describe: (part) => [formatPrice(part.price), part.sellerName, part.contactPhone],
  },
  meet: {
    get report() {
      return t('Report this meet')
    },
    get label() {
      return t('Meet')
    },
    icon: CalendarDays,
    routeName: 'car-meet-detail',
    describe: (meet) => [formatDateTime(meet.startsAt), meet.organiserName],
  },
}

// The values match the "reason" column of listing_reports. `only`: the kinds it makes sense for.
const REPORT_REASONS = [
  {
    value: 'scam',
    get label() {
      return t('Looks like a scam')
    },
  },
  {
    value: 'fake_listing',
    get label() {
      return t('Fake, or not their photos')
    },
  },
  {
    value: 'already_sold',
    get label() {
      return t('Already sold')
    },
    only: ['car', 'part'],
  },
  {
    value: 'wrong_information',
    get label() {
      return t('Wrong information')
    },
  },
  {
    value: 'offensive',
    get label() {
      return t('Offensive or inappropriate')
    },
  },
  {
    value: 'other',
    get label() {
      return t('Something else')
    },
  },
]

export function reportReasonsFor(kind) {
  return REPORT_REASONS.filter((reason) => !reason.only || reason.only.includes(kind))
}

export function reportReasonLabel(value) {
  return REPORT_REASONS.find((reason) => reason.value === value)?.label ?? value
}

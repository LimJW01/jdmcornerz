import { CalendarDays, CarFront, Cog, KeyRound } from 'lucide-vue-next'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { formatDateTime, formatPrice } from '@/shared/utils/format'

// What can be reported. The keys match the kinds in backend/reports/listingReportService.js.
//   describe   the line about it on the admin's report card: price or time, who, and their phone
export const REPORT_KINDS = {
  car: {
    noun: 'car',
    label: 'Car for sale',
    icon: CarFront,
    routeName: 'car-listing-detail',
    bucket: PHOTO_BUCKETS.cars,
    describe: (car) => [formatPrice(car.price), car.sellerName, car.contactPhone],
  },
  part: {
    noun: 'part',
    label: 'Part',
    icon: Cog,
    routeName: 'part-listing-detail',
    bucket: PHOTO_BUCKETS.parts,
    describe: (part) => [formatPrice(part.price), part.sellerName, part.contactPhone],
  },
  rental: {
    noun: 'car',
    label: 'Car for rent',
    icon: KeyRound,
    routeName: 'rental-car-detail',
    bucket: PHOTO_BUCKETS.cars,
    describe: (car) => [`${formatPrice(car.dailyRate)} a day`, car.ownerName, car.contactPhone],
  },
  meet: {
    noun: 'meet',
    label: 'Meet',
    icon: CalendarDays,
    routeName: 'car-meet-detail',
    describe: (meet) => [formatDateTime(meet.startsAt), meet.organiserName],
  },
}

// The values match the "reason" column of listing_reports. `only`: the kinds it makes sense for.
const REPORT_REASONS = [
  { value: 'scam', label: 'Looks like a scam' },
  { value: 'fake_listing', label: 'Fake, or not their photos' },
  { value: 'already_sold', label: 'Already sold', only: ['car', 'part'] },
  { value: 'wrong_information', label: 'Wrong information' },
  { value: 'offensive', label: 'Offensive or inappropriate' },
  { value: 'other', label: 'Something else' },
]

export function reportReasonsFor(kind) {
  return REPORT_REASONS.filter((reason) => !reason.only || reason.only.includes(kind))
}

export function reportReasonLabel(value) {
  return REPORT_REASONS.find((reason) => reason.value === value)?.label ?? value
}

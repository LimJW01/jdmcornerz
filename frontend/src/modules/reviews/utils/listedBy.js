import { KeyRound, ShieldCheck, Store, Wrench } from 'lucide-vue-next'
import { SITE_TEAM_NAME } from '@/modules/reviews/constants/reviews'
import { sellerType } from '@/modules/reviews/constants/sellers'

// What <ListedBy> shows for each feature: who listed it, what kind of member they are, and the
// rating that matters there. Use as <ListedBy v-bind="listedByWorkshop(workshop)" />.
// `listedBy` on an item is the member's public card, added by attachListedBy (memberProfileService).

const MEMBER_FALLBACK_NAME = 'JDM Cornerz member'

// Workshops and service vendors without a manager are run by the site team.
const SITE_TEAM = { name: SITE_TEAM_NAME, label: 'Official', tone: 'purple', icon: ShieldCheck }

function managedBy(item, label, icon) {
  const team = !item.listedBy
  return {
    ...(team
      ? SITE_TEAM
      : { name: item.listedBy.name || MEMBER_FALLBACK_NAME, label, tone: 'teal', icon }),
    rating: item.rating,
    reviewCount: item.reviewCount,
    memberSince: item.listedBy?.memberSince ?? null,
    verified: item.verified,
  }
}

export function listedByWorkshop(workshop) {
  return managedBy(workshop, 'Workshop', Wrench)
}

export function listedByServiceVendor(vendor) {
  return managedBy(vendor, 'Vendor', Store)
}

// A rental car is rated itself (by the people who rented it).
export function listedByRentalCar(car) {
  return {
    name: car.ownerName,
    label: 'Car owner',
    tone: 'blue',
    icon: KeyRound,
    rating: car.rating,
    reviewCount: car.reviewCount,
    memberSince: car.listedBy?.memberSince ?? null,
  }
}

// Parts and cars for sale show the seller's rating from the buyers they confirmed.
export function listedBySeller(listing) {
  const type = sellerType(listing.sellerType)
  return {
    name: listing.sellerName || SITE_TEAM_NAME,
    label: type.label,
    tone: type.tone,
    icon: type.icon,
    rating: listing.listedBy?.sellerRating ?? null,
    reviewCount: listing.listedBy?.sellerReviewCount ?? 0,
    memberSince: listing.listedBy?.memberSince ?? null,
  }
}

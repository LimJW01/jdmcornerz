import { ShieldCheck, Store, Wrench } from 'lucide-vue-next'
import { SITE_TEAM_NAME } from '@/modules/reviews/constants/reviews'
import { sellerType } from '@/modules/reviews/constants/sellers'
import { t } from '@/shared/composables/useLanguage'

// What <ListedBy> shows for each feature: who listed it, what kind of member they are, and the
// rating that matters there. Use as <ListedBy v-bind="listedByWorkshop(workshop)" />.
// `listedBy` on an item is the member's public card, added by attachListedBy (memberProfileService).

// Workshops and service vendors without a manager are run by the site team.
const siteTeam = () => ({ name: t(SITE_TEAM_NAME), label: t('Official'), icon: ShieldCheck })

function managedBy(item, label, icon) {
  const team = !item.listedBy
  return {
    ...(team ? siteTeam() : { name: item.listedBy.name || t('JDM Cornerz member'), label, icon }),
    rating: item.rating,
    reviewCount: item.reviewCount,
    memberSince: item.listedBy?.memberSince ?? null,
    verified: item.verified,
  }
}

export function listedByWorkshop(workshop) {
  return managedBy(workshop, t('Workshop'), Wrench)
}

export function listedByServiceVendor(vendor) {
  return managedBy(vendor, t('Vendor'), Store)
}

// Parts and cars for sale show the seller's rating from the buyers they confirmed.
export function listedBySeller(listing) {
  const type = sellerType(listing.sellerType)
  return {
    name: listing.sellerName || t(SITE_TEAM_NAME),
    label: type.label,
    icon: type.icon,
    rating: listing.listedBy?.sellerRating ?? null,
    reviewCount: listing.listedBy?.sellerReviewCount ?? 0,
    memberSince: listing.listedBy?.memberSince ?? null,
  }
}

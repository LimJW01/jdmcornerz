import { Sparkles, Store, UserRound, Wrench } from 'lucide-vue-next'
import { t } from '@/shared/composables/useLanguage'

// Who is selling a part or a car. The values match the "seller_type" columns, which the database
// sets from the seller's account type (so a seller cannot pick it themselves).
// Cars are sold by private sellers and dealers; parts also by workshops, and sample parts have none.
export const SELLER_TYPES = {
  individual: {
    get label() {
      return t('Private seller')
    },
    icon: UserRound,
  },
  workshop: {
    get label() {
      return t('Workshop')
    },
    icon: Wrench,
  },
  dealer: {
    get label() {
      return t('Dealer')
    },
    icon: Store,
  },
  sample: {
    get label() {
      return t('Sample listing')
    },
    icon: Sparkles,
  },
}

// The seller type of a listing; listings saved before seller types existed count as private.
export function sellerType(value) {
  return SELLER_TYPES[value] ?? SELLER_TYPES.individual
}

// Choices for an "All sellers" filter, e.g. sellerTypeOptions(['individual', 'dealer']).
export function sellerTypeOptions(values) {
  return values.map((value) => ({ value, label: SELLER_TYPES[value].label }))
}

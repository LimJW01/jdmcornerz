import { Sparkles, Store, UserRound, Wrench } from 'lucide-vue-next'

// Who is selling a part or a car. The values match the "seller_type" columns, which the database
// sets from the seller's account type (so a seller cannot pick it themselves).
// Cars are sold by private sellers and dealers; parts also by workshops, and sample parts have none.
export const SELLER_TYPES = {
  individual: { label: 'Private seller', tone: 'neutral', icon: UserRound },
  workshop: { label: 'Workshop', tone: 'teal', icon: Wrench },
  dealer: { label: 'Dealer', tone: 'purple', icon: Store },
  sample: { label: 'Sample listing', tone: 'amber', icon: Sparkles },
}

// The seller type of a listing; listings saved before seller types existed count as private.
export function sellerType(value) {
  return SELLER_TYPES[value] ?? SELLER_TYPES.individual
}

// Choices for an "All sellers" filter, e.g. sellerTypeOptions(['individual', 'dealer']).
export function sellerTypeOptions(values) {
  return values.map((value) => ({ value, label: SELLER_TYPES[value].label }))
}

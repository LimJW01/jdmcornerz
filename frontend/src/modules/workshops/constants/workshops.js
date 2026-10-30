// Shared choices for workshops.

// The orders the workshop list can be sorted in (the first is the default).
// A workshop without reviews yet has no rating, so it counts as 0.
export const WORKSHOP_SORTS = [
  {
    value: 'top_rated',
    label: 'Top rated',
    compare: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.reviewCount - a.reviewCount,
  },
  {
    value: 'most_reviews',
    label: 'Most reviews',
    compare: (a, b) => b.reviewCount - a.reviewCount,
  },
  { value: 'name', label: 'Name A to Z', compare: (a, b) => a.name.localeCompare(b.name) },
]

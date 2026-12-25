// Shared choices for parts for sale.

// What kind of part it is. The values match the "category" column in the database; `model` (from
// PartRender.vue) stands in for a missing photo.
export const PART_CATEGORIES = [
  { value: 'half_cut', label: 'Half-cut', model: 'half-cut' },
  { value: 'engine', label: 'Engine', model: 'piston' },
  { value: 'gearbox', label: 'Gearbox', model: 'gears' },
  { value: 'suspension', label: 'Suspension', model: 'coilover' },
  { value: 'body', label: 'Body panels', model: 'headlight' },
  { value: 'interior', label: 'Interior', model: 'steering-wheel' },
  { value: 'wheels', label: 'Wheels & tyres', model: 'wheel' },
  { value: 'electrical', label: 'Electrical & ECU', model: 'spark-plug' },
  { value: 'other', label: 'Other', model: 'disc' },
]

export function partCategoryLabel(value) {
  return PART_CATEGORIES.find((category) => category.value === value)?.label ?? value
}

// The orders the parts list can be sorted in (the first is the default).
export const PART_LISTING_SORTS = [
  {
    value: 'newest',
    label: 'Newest first',
    compare: (a, b) => b.createdAt.localeCompare(a.createdAt),
  },
  { value: 'price_low', label: 'Price: low to high', compare: (a, b) => a.price - b.price },
  { value: 'price_high', label: 'Price: high to low', compare: (a, b) => b.price - a.price },
]

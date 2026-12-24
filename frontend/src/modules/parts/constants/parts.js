// Shared choices for parts for sale.

// What kind of part it is. The values match the "category" column in the database; `drawing` (from
// PartDrawing.vue) stands in for a missing photo.
export const PART_CATEGORIES = [
  { value: 'half_cut', label: 'Half-cut', drawing: 'disc' },
  { value: 'engine', label: 'Engine', drawing: 'piston' },
  { value: 'gearbox', label: 'Gearbox', drawing: 'gears' },
  { value: 'suspension', label: 'Suspension', drawing: 'coilover' },
  { value: 'body', label: 'Body panels', drawing: 'headlight' },
  { value: 'interior', label: 'Interior', drawing: 'steering-wheel' },
  { value: 'wheels', label: 'Wheels & tyres', drawing: 'wheel' },
  { value: 'electrical', label: 'Electrical & ECU', drawing: 'spark-plug' },
  { value: 'other', label: 'Other', drawing: 'disc' },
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

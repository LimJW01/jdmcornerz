// Shared choices for parts for sale.

// What kind of part it is. The values match the "category" column in the database.
export const PART_CATEGORIES = [
  { value: 'half_cut', label: 'Half-cut' },
  { value: 'engine', label: 'Engine' },
  { value: 'gearbox', label: 'Gearbox' },
  { value: 'suspension', label: 'Suspension' },
  { value: 'body', label: 'Body panels' },
  { value: 'interior', label: 'Interior' },
  { value: 'wheels', label: 'Wheels & tyres' },
  { value: 'electrical', label: 'Electrical & ECU' },
  { value: 'other', label: 'Other' },
]

export function partCategoryLabel(value) {
  return PART_CATEGORIES.find((category) => category.value === value)?.label ?? value
}

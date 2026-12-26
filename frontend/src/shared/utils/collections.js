// Returns the unique values of a list, sorted A-Z. Used to build dropdown options.
export function uniqueSorted(values) {
  return [...new Set(values)].sort()
}

// Sorts values (e.g. the brands of the cars on show) into the same groups as a full grouped
// option list (e.g. CAR_BRAND_OPTIONS), keeping only the groups that have any of them.
// Filters then show "Japan", "Germany"... headings with only choices that find something.
// Values that are not in the full list come last, A-Z.
export function groupLike(values, groupedOptions) {
  const present = new Set(values)
  const grouped = []
  for (const option of groupedOptions) {
    if (option.group) {
      const found = option.options.filter((value) => present.has(value))
      if (found.length) grouped.push({ group: option.group, options: found })
    } else if (present.has(option)) {
      grouped.push(option)
    }
  }
  const known = new Set(grouped.flatMap((option) => option.options ?? [option]))
  return [...grouped, ...uniqueSorted(values.filter((value) => !known.has(value)))]
}

// Splits items (bookings, appointments) into titled groups by their status, leaving out empty ones.
//   groups: [{ title, statuses: [...], only?, newestFirst?, hint?, emptyText? }], see
//   BOOKING_DASHBOARD_GROUPS. `only(item)` narrows a group further, e.g. to one day; a group with an
//   `emptyText` also shows when nothing is in it.
export function groupByStatus(items, groups) {
  return groups
    .map(({ statuses, only = () => true, newestFirst, ...group }) => {
      const found = items.filter((item) => statuses.includes(item.status) && only(item))
      return { ...group, items: newestFirst ? found.reverse() : found }
    })
    .filter((group) => group.items.length || group.emptyText)
}

// Returns a copy of a list with one item swapped for its updated version (matched by id).
export function replaceById(items, updated) {
  return items.map((item) => (item.id === updated.id ? updated : item))
}

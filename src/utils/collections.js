// Returns the unique values of a list, sorted A-Z. Used to build dropdown options.
export function uniqueSorted(values) {
  return [...new Set(values)].sort()
}

// Returns a copy of a list with one item swapped for its updated version (matched by id).
export function replaceById(items, updated) {
  return items.map((item) => (item.id === updated.id ? updated : item))
}

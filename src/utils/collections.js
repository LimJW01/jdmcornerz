// Returns the unique values of a list, sorted A-Z. Used to build dropdown options.
export function uniqueSorted(values) {
  return [...new Set(values)].sort()
}

import { computed, reactive, ref } from 'vue'

// The search box, dropdown filters and sort order of a list page (cars, parts, workshops, meets).
//
//   const { filters, sortBy, isFiltered, clearFilters, applySort } = useListFilters(
//     { search: '', brand: '' }, // every filter with its "show everything" value
//     CAR_LISTING_SORTS,         // optional: [{ value, label, compare }]; the first is the default
//   )
//
//   isFiltered    true when any filter is set (to show "Clear filters")
//   clearFilters  puts every filter back to "show everything"
//   applySort     returns a sorted copy of a list, in the chosen order
export function useListFilters(defaults, sorts = []) {
  const filters = reactive({ ...defaults })
  const sortBy = ref(sorts[0]?.value ?? '')

  const isFiltered = computed(() =>
    Object.keys(defaults).some((key) => filters[key] !== defaults[key]),
  )

  function clearFilters() {
    Object.assign(filters, defaults)
  }

  function applySort(items) {
    const sort = sorts.find((option) => option.value === sortBy.value)
    return sort ? [...items].sort(sort.compare) : items
  }

  return { filters, sortBy, isFiltered, clearFilters, applySort }
}

import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// The search box, dropdown filters and sort order of a list page (cars, parts, workshops, meets).
// They are kept in the page's address (/cars?brand=Honda&sort=price_low), so Back returns to the
// same list and a filtered list can be shared.
//
//   const { filters, sortBy, isFiltered, clearFilters, applySort } = useListFilters(
//     { search: '', brand: '' }, // every filter with its "show everything" value (null: a number)
//     CAR_LISTING_SORTS,         // optional: [{ value, label, compare }]; the first is the default
//   )
//
//   isFiltered    true when any filter is set (to show "Clear filters")
//   clearFilters  puts every filter back to "show everything"
//   applySort     returns a sorted copy of a list, in the chosen order
export function useListFilters(defaults, sorts = []) {
  const route = useRoute()
  const router = useRouter()
  const defaultSort = sorts[0]?.value ?? ''

  const filters = reactive({ ...defaults })
  const sortBy = ref(defaultSort)

  // ---------- Address -> filters ----------
  function readAddress() {
    for (const [key, defaultValue] of Object.entries(defaults)) {
      const value = route.query[key]
      if (typeof value !== 'string') filters[key] = defaultValue
      else if (defaultValue !== null) filters[key] = value
      else filters[key] = Number(value) || null
    }
    const { sort } = route.query
    sortBy.value = sorts.some((option) => option.value === sort) ? sort : defaultSort
  }
  readAddress()

  // ---------- Filters -> address ----------
  // Other things in the address (e.g. ?category= on Car services) are left alone.
  function toQuery() {
    const query = { ...route.query }
    const values = { ...filters, sort: sortBy.value }
    for (const [key, value] of Object.entries(values)) {
      if (value === (key === 'sort' ? defaultSort : defaults[key])) delete query[key]
      else query[key] = String(value)
    }
    return query
  }

  // Waits for a pause in the typing. `written` remembers what this page wrote itself, so only a
  // change from outside (e.g. choosing "Cars" in the menu again) is read back into the filters.
  const TYPING_PAUSE_MS = 250
  let timer = null
  let written = ''

  watch([filters, sortBy], () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      const query = toQuery()
      written = JSON.stringify(query)
      router.replace({ query })
    }, TYPING_PAUSE_MS)
  })
  onBeforeUnmount(() => clearTimeout(timer))

  watch(
    () => route.query,
    (query) => {
      if (JSON.stringify(query) !== written) readAddress()
    },
  )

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

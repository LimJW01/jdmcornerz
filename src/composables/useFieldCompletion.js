import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

// Counts the required fields inside an element and how many are already filled in correctly,
// and keeps both numbers current while the person types or picks.
// Used by FormSection (the tick on each step) and FormProgress (the bar at the top of a form).
//   const { total, filled } = useFieldCompletion(() => sectionElement.value)

// Calendars and dropdowns open in panels outside the form, so the whole page is listened to.
const UPDATE_EVENTS = ['input', 'change', 'click', 'keyup']

export function useFieldCompletion(getElement) {
  const total = ref(0)
  const filled = ref(0)

  function count() {
    const fields = [...(getElement()?.querySelectorAll('[required]') ?? [])]
    total.value = fields.length
    // validity.valid only reads the state; checkValidity() would show error messages too early.
    filled.value = fields.filter((field) => field.validity.valid).length
  }

  // Wait for Vue to update the page, so a value just picked is already in its field.
  function recount() {
    nextTick(count)
  }

  onMounted(() => {
    recount() // fields filled in from saved details get their values just after mounting
    UPDATE_EVENTS.forEach((name) => document.addEventListener(name, recount))
  })

  onBeforeUnmount(() => {
    UPDATE_EVENTS.forEach((name) => document.removeEventListener(name, recount))
  })

  return { total, filled }
}

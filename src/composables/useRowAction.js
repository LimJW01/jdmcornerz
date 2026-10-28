import { ref } from 'vue'

// For lists where each item has its own buttons (cancel a booking, mark a car as sold...).
// `run(item, action)` runs one action for one item and:
//   - remembers which item is busy, so the page can disable that item's buttons (busyId)
//   - calls `onDone` with the action's result, so the page can update its list
//   - shows a friendly message if it fails (actionError)
export function useRowAction(onDone) {
  const busyId = ref(null)
  const actionError = ref('')

  async function run(item, action) {
    actionError.value = ''
    busyId.value = item.id
    try {
      await onDone(await action())
    } catch (err) {
      console.error(err)
      actionError.value = 'That did not work. Please refresh the page and try again.'
    } finally {
      busyId.value = null
    }
  }

  return { busyId, actionError, run }
}

import { ref } from 'vue'
import { showToast } from '@/shared/composables/useToast'
import { reportError } from '@backend/shared/errorReportService'
import { refusalText } from '@/shared/utils/refusals'
import { t } from '@/shared/composables/useLanguage'

// For lists where each item has its own buttons (cancel a booking, mark a car as sold...).
// `run(item, action, successMessage)` runs one action for one item and:
//   - remembers which item is busy, so the page can disable that item's buttons (busyId)
//   - calls `onDone` with the action's result, so the page can update its list
//   - shows a slide-in message: `successMessage` when it worked, otherwise the reason the
//     database gave, or a friendly general error
export function useRowAction(onDone) {
  const busyId = ref(null)

  async function run(item, action, successMessage) {
    busyId.value = item.id
    try {
      await onDone(await action())
      showToast(successMessage)
    } catch (err) {
      const refusal = refusalText(err)
      if (!refusal) reportError(err, 'useRowAction: run')
      showToast(refusal || t('That did not work. Please refresh the page and try again.'), 'error')
    } finally {
      busyId.value = null
    }
  }

  return { busyId, run }
}

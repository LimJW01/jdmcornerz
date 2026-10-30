import { onMounted, ref } from 'vue'

// Runs a loading function when the page opens and tracks its progress, so a page can show
// "Loading...", the result, or an error message.
//   const { data, loading, error } = useAsyncData(fetchWorkshops)
export function useAsyncData(load, initialValue = []) {
  const data = ref(initialValue)
  const loading = ref(true)
  const error = ref(null)

  onMounted(async () => {
    try {
      data.value = await load()
    } catch (err) {
      reportError(err, 'useAsyncData: loading page data')
      error.value = err
    } finally {
      loading.value = false
    }
  })

  return { data, loading, error }
}
import { reportError } from '@backend/shared/errorReportService'

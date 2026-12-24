import { onMounted, ref } from 'vue'
import { reportError } from '@backend/shared/errorReportService'

// Runs a loading function when the page opens and tracks its progress, so a page can show
// "Loading...", the result, or an error message.
//   const { data, loading, error, reload } = useAsyncData(fetchWorkshops)
// reload() fetches again in the background: the page keeps showing what it has until then.
export function useAsyncData(load, initialValue = []) {
  const data = ref(initialValue)
  const loading = ref(true)
  const error = ref(null)

  async function reload() {
    try {
      data.value = await load()
      error.value = null
    } catch (err) {
      reportError(err, 'useAsyncData: loading page data')
      if (loading.value) error.value = err // a failed refresh keeps what is already on the page
    } finally {
      loading.value = false
    }
  }
  onMounted(reload)

  return { data, loading, error, reload }
}

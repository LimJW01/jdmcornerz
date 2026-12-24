import { watch } from 'vue'
import { useNotifications } from '@/modules/notifications/composables/useNotifications'

// Keeps a page with bookings up to date while it is open: runs `reload` whenever a notification
// arrives (a new request, an answer, a cancellation).
//   const { data, reload } = useAsyncData(...)
//   useReloadOnNotification(reload)
export function useReloadOnNotification(reload) {
  const { ringCount } = useNotifications()
  watch(ringCount, reload)
}

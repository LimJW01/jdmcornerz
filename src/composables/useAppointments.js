import { computed, ref, watch } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useNotifications } from '@/composables/useNotifications'
import { reportError } from '@/services/errorReportService'
import { fetchMyBookings, fetchWorkshopBookings } from '@/services/bookingService'
import { fetchManagedWorkshop } from '@/services/workshopService'
import { todayIsoDate } from '@/utils/dates'

// The appointments shortcut in the top bar, shared by the whole site:
//   myBookings        the bookings this person made for their own car
//   workshop          the workshop they manage (mechanics), or null
//   workshopBookings  the requests sent to that workshop
// Loaded when someone logs in, and again whenever a notification arrives (a booking may have
// changed) or the shortcut is opened.
//   const { needsAction, myUpcoming, workshopQueue, reload } = useAppointments()

const myBookings = ref([])
const workshop = ref(null)
const workshopBookings = ref([])
const loading = ref(false)
let isWatching = false

const byDate = (a, b) => a.preferredDate.localeCompare(b.preferredDate)

async function load(userId) {
  loading.value = true
  try {
    const [mine, managed] = await Promise.all([
      fetchMyBookings(userId),
      fetchManagedWorkshop(userId),
    ])
    myBookings.value = mine
    workshop.value = managed
    workshopBookings.value = managed ? await fetchWorkshopBookings(managed.id) : []
  } catch (err) {
    reportError(err, 'useAppointments: load')
  } finally {
    loading.value = false
  }
}

function watchLoginAndNotifications() {
  if (isWatching) return
  isWatching = true
  const { user } = useAuth()
  const { ringCount } = useNotifications()
  watch(
    () => user.value?.id,
    (userId) => {
      myBookings.value = []
      workshop.value = null
      workshopBookings.value = []
      if (userId) load(userId)
    },
    { immediate: true },
  )
  watch(ringCount, () => {
    if (user.value) load(user.value.id)
  })
}

export function useAppointments() {
  watchLoginAndNotifications()
  const { user } = useAuth()
  const today = todayIsoDate()

  // My own bookings still to come: a suggested new time to answer first, then soonest first.
  const myUpcoming = computed(() => [
    ...myBookings.value.filter((b) => b.status === 'rescheduled').sort(byDate),
    ...myBookings.value
      .filter((b) => ['pending', 'confirmed'].includes(b.status) && b.preferredDate >= today)
      .sort(byDate),
  ])

  // The workshop's requests: new ones to answer first, then confirmed visits still to come.
  const workshopQueue = computed(() => [
    ...workshopBookings.value.filter((b) => b.status === 'pending').sort(byDate),
    ...workshopBookings.value
      .filter((b) => b.status === 'confirmed' && b.preferredDate >= today)
      .sort(byDate),
  ])

  // The number on the button: requests to answer, plus new times suggested to me.
  const needsAction = computed(
    () =>
      workshopBookings.value.filter((b) => b.status === 'pending').length +
      myBookings.value.filter((b) => b.status === 'rescheduled').length,
  )

  function reload() {
    if (user.value) load(user.value.id)
  }

  return { workshop, myUpcoming, workshopQueue, needsAction, loading, reload }
}

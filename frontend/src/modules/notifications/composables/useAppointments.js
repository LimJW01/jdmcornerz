import { computed, ref, watch } from 'vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useNotifications } from '@/modules/notifications/composables/useNotifications'
import { reportError } from '@backend/shared/errorReportService'
import { fetchMyBookings, fetchWorkshopBookings } from '@backend/workshops/bookingService'
import { fetchMyRentalTrips, fetchRentalRequests } from '@backend/rentals/rentalBookingService'
import { fetchMyServiceAppointments } from '@backend/carServices/serviceAppointmentService'
import { fetchManagedWorkshop } from '@backend/workshops/workshopService'
import { toIsoDate, todayIsoDate } from '@/shared/utils/dates'

// The appointments shortcut in the top bar, shared by the whole site:
//   myBookings        the bookings this person made for their own car
//   workshop          the workshop they manage (mechanics), or null
//   workshopBookings  the requests sent to that workshop
//   rentalRequests    rental requests and offers for the cars this person rents out
//   rentalTrips       the cars this person asked to rent
//   serviceVisits     car service appointments (road tax, insurance, inspection, JPJ runner)
// Loaded when someone logs in, and again whenever a notification arrives (a booking may have
// changed) or the shortcut is opened.
//   const { needsAction, myUpcoming, workshopQueue, rentalQueue, upcomingTrips, upcomingServices,
//     reload } = useAppointments()

const myBookings = ref([])
const workshop = ref(null)
const workshopBookings = ref([])
const rentalRequests = ref([])
const rentalTrips = ref([])
const serviceVisits = ref([])
const loading = ref(false)
let isWatching = false

// Soonest first: by day, then by time.
const byDate = (a, b) =>
  `${a.preferredDate} ${a.preferredTime}`.localeCompare(`${b.preferredDate} ${b.preferredTime}`)

async function load(userId) {
  loading.value = true
  // Loaded side by side; if one part fails, the others still show.
  const results = await Promise.allSettled([
    fetchMyBookings(userId),
    fetchManagedWorkshop(userId),
    fetchRentalRequests(userId),
    fetchMyRentalTrips(userId),
    fetchMyServiceAppointments(userId),
  ])
  results
    .filter((result) => result.status === 'rejected')
    .forEach((result) => reportError(result.reason, 'useAppointments: load'))
  const [mine, managed, requests, trips, visits] = results.map((result) => result.value)
  myBookings.value = mine ?? []
  rentalRequests.value = requests ?? []
  rentalTrips.value = trips ?? []
  serviceVisits.value = visits ?? []
  workshop.value = managed ?? null
  try {
    workshopBookings.value = workshop.value ? await fetchWorkshopBookings(workshop.value.id) : []
  } catch (err) {
    reportError(err, 'useAppointments: load workshop bookings')
  }
  loading.value = false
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
      rentalRequests.value = []
      rentalTrips.value = []
      serviceVisits.value = []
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

  // Rental requests for my cars: ones to answer first, then accepted rentals still to come.
  const rentalQueue = computed(() => {
    const now = new Date().toISOString()
    return [
      ...rentalRequests.value.filter((b) => b.status === 'pending' && b.pickupAt > now),
      ...rentalRequests.value.filter((b) => b.status === 'accepted' && b.returnAt > now),
    ]
  })

  // Cars I asked to rent that are still to come, waiting for an answer or accepted.
  const upcomingTrips = computed(() => {
    const now = new Date().toISOString()
    return rentalTrips.value.filter(
      (b) => ['pending', 'accepted'].includes(b.status) && b.returnAt > now,
    )
  })

  // Car service appointments from today onwards, waiting for the vendor or confirmed (a tow asked
  // for "as soon as possible" is booked for that very moment, so it stays all day).
  const upcomingServices = computed(() =>
    serviceVisits.value.filter(
      (a) =>
        ['pending', 'confirmed'].includes(a.status) &&
        toIsoDate(new Date(a.appointmentAt)) >= today,
    ),
  )

  // The number on the button: requests to answer, plus new times suggested to me.
  const needsAction = computed(
    () =>
      workshopBookings.value.filter((b) => b.status === 'pending').length +
      myBookings.value.filter((b) => b.status === 'rescheduled').length +
      rentalQueue.value.filter((b) => b.status === 'pending').length,
  )

  function reload() {
    if (user.value) load(user.value.id)
  }

  return {
    workshop,
    myUpcoming,
    workshopQueue,
    rentalQueue,
    upcomingTrips,
    upcomingServices,
    needsAction,
    loading,
    reload,
  }
}

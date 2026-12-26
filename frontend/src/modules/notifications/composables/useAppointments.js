import { computed, ref } from 'vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useNotifications } from '@/modules/notifications/composables/useNotifications'
import { reportError } from '@backend/shared/errorReportService'
import { fetchMyBookings, fetchWorkshopBookings } from '@backend/workshops/bookingService'
import { fetchMyRentalTrips, fetchRentalRequests } from '@backend/rentals/rentalBookingService'
import {
  fetchMyServiceAppointments,
  fetchVendorAppointments,
} from '@backend/carServices/serviceAppointmentService'
import { fetchManagedServiceVendor } from '@backend/carServices/serviceVendorService'
import { fetchWorkshopOf } from '@backend/workshops/workshopWorkerService'
import { toIsoDate, todayIsoDate } from '@/shared/utils/dates'
import { watchForever } from '@/shared/utils/watchForever'

// The appointments shortcut in the top bar, shared by the whole site:
//   myBookings        the bookings this person made for their own car
//   workshop          the workshop they manage or work at, or null
//   isWorker          they only work there: they see its bookings, the manager answers them
//   workshopBookings  the requests sent to that workshop
//   rentalRequests    rental requests and offers for the cars this person rents out
//   rentalTrips       the cars this person asked to rent
//   serviceVisits     car service appointments (towing, road tax, insurance, inspection, JPJ runner)
//   vendor            the car service they run, or null
//   vendorVisits      the appointments with that service
// Loaded when someone logs in, and again whenever a notification arrives (a booking may have
// changed) or the shortcut is opened.
//   const { needsAction, myUpcoming, workshopQueue, rentalQueue, upcomingTrips, upcomingServices,
//     vendor, vendorQueue, isWorker, workshopToAnswer, reload } = useAppointments()

const myBookings = ref([])
const workshop = ref(null)
const workshopBookings = ref([])
const rentalRequests = ref([])
const rentalTrips = ref([])
const serviceVisits = ref([])
const vendor = ref(null)
const vendorVisits = ref([])
let isWatching = false

// Soonest first: by day, then by time.
const byDate = (a, b) =>
  `${a.preferredDate} ${a.preferredTime}`.localeCompare(`${b.preferredDate} ${b.preferredTime}`)

// The business this person runs and what was sent to it, e.g. { business: workshop, requests }.
async function loadManaged(fetchBusiness, fetchRequests) {
  const business = await fetchBusiness()
  return { business, requests: business ? await fetchRequests(business.id) : [] }
}

async function load(userId) {
  // Loaded side by side; if one part fails, the others still show.
  const results = await Promise.allSettled([
    fetchMyBookings(userId),
    fetchRentalRequests(userId),
    fetchMyRentalTrips(userId),
    fetchMyServiceAppointments(userId),
    loadManaged(() => fetchWorkshopOf(userId), fetchWorkshopBookings),
    loadManaged(() => fetchManagedServiceVendor(userId), fetchVendorAppointments),
  ])
  if (useAuth().user.value?.id !== userId) return // someone else logged in meanwhile
  results
    .filter((result) => result.status === 'rejected')
    .forEach((result) => reportError(result.reason, 'useAppointments: load'))
  const [mine, requests, trips, visits, myWorkshop, myVendor] = results.map((r) => r.value)
  myBookings.value = mine ?? []
  rentalRequests.value = requests ?? []
  rentalTrips.value = trips ?? []
  serviceVisits.value = visits ?? []
  workshop.value = myWorkshop?.business ?? null
  workshopBookings.value = myWorkshop?.requests ?? []
  vendor.value = myVendor?.business ?? null
  vendorVisits.value = myVendor?.requests ?? []
}

function watchLoginAndNotifications() {
  if (isWatching) return
  isWatching = true
  const { user } = useAuth()
  const { ringCount } = useNotifications()
  watchForever(
    () => user.value?.id,
    (userId) => {
      myBookings.value = []
      workshop.value = null
      workshopBookings.value = []
      rentalRequests.value = []
      rentalTrips.value = []
      serviceVisits.value = []
      vendor.value = null
      vendorVisits.value = []
      if (userId) load(userId)
    },
    { immediate: true },
  )
  watchForever(ringCount, () => {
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

  const isWorker = computed(() => !!workshop.value && workshop.value.managerId !== user.value?.id)

  // How many requests the workshop's manager still has to answer.
  const workshopToAnswer = computed(() =>
    isWorker.value ? 0 : workshopBookings.value.filter((b) => b.status === 'pending').length,
  )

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

  // Confirmed car service appointments count until the end of their day (a tow asked for "as soon
  // as possible" is booked for that very moment).
  const isComing = (a) => toIsoDate(new Date(a.appointmentAt)) >= today

  const upcomingServices = computed(() =>
    serviceVisits.value.filter((a) => ['pending', 'confirmed'].includes(a.status) && isComing(a)),
  )

  // The service vendor's appointments: new ones to answer first, then confirmed ones still to come.
  const vendorQueue = computed(() => [
    ...vendorVisits.value.filter((a) => a.status === 'pending'),
    ...vendorVisits.value.filter((a) => a.status === 'confirmed' && isComing(a)),
  ])

  // The number on the button: requests to answer, plus new times suggested to me.
  const needsAction = computed(
    () =>
      workshopToAnswer.value +
      vendorVisits.value.filter((a) => a.status === 'pending').length +
      myBookings.value.filter((b) => b.status === 'rescheduled').length +
      rentalQueue.value.filter((b) => b.status === 'pending').length,
  )

  function reload() {
    if (user.value) load(user.value.id)
  }

  return {
    workshop,
    isWorker,
    workshopToAnswer,
    myUpcoming,
    workshopQueue,
    rentalQueue,
    upcomingTrips,
    upcomingServices,
    vendor,
    vendorQueue,
    needsAction,
    reload,
  }
}

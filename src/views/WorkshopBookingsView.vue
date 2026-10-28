<script setup>
import { computed, ref } from 'vue'
import { Inbox, Store, TriangleAlert } from 'lucide-vue-next'
import BookingCard from '@/components/bookings/BookingCard.vue'
import WorkshopBookingActions from '@/components/bookings/WorkshopBookingActions.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { useAuth } from '@/composables/useAuth'
import {
  completeBooking,
  confirmBooking,
  declineBooking,
  fetchWorkshopBookings,
  proposeNewTime,
} from '@/services/bookingService'
import { fetchManagedWorkshop } from '@/services/workshopService'

const { user } = useAuth()

// Finds the workshop this account manages, then loads the bookings sent to it.
async function loadDashboard() {
  const workshop = await fetchManagedWorkshop(user.value.id)
  if (!workshop) return { workshop: null, bookings: [] }
  return { workshop, bookings: await fetchWorkshopBookings(workshop.id) }
}

const {
  data: dashboard,
  loading,
  error,
} = useAsyncData(loadDashboard, {
  workshop: null,
  bookings: [],
})

const busyId = ref(null)
const actionError = ref('')

// Requests that need an answer come first.
const STATUS_ORDER = ['pending', 'rescheduled', 'confirmed', 'completed', 'declined', 'cancelled']
const sortedBookings = computed(() =>
  [...dashboard.value.bookings].sort(
    (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
  ),
)

function replaceBooking(updated) {
  dashboard.value.bookings = dashboard.value.bookings.map((b) =>
    b.id === updated.id ? updated : b,
  )
}

async function run(booking, action) {
  actionError.value = ''
  busyId.value = booking.id
  try {
    replaceBooking(await action())
  } catch (err) {
    console.error(err)
    actionError.value = 'That did not work. Please refresh the page and try again.'
  } finally {
    busyId.value = null
  }
}
</script>

<template>
  <section>
    <EmptyState v-if="loading" loading>Loading...</EmptyState>
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load the dashboard. Please try again later.
    </EmptyState>
    <EmptyState
      v-else-if="!dashboard.workshop"
      :icon="Store"
      title="No workshop linked to this account"
    >
      Workshop owners get a dashboard here to confirm, reschedule and complete bookings. Ask JDM
      Cornerz to link your workshop to this account.
    </EmptyState>

    <template v-else>
      <h1>Booking requests</h1>
      <p class="page-subtitle">{{ dashboard.workshop.name }}</p>
      <p v-if="actionError" class="dashboard-error">{{ actionError }}</p>

      <div v-if="sortedBookings.length" class="card-grid">
        <BookingCard
          v-for="booking in sortedBookings"
          :key="booking.id"
          :booking="booking"
          audience="workshop"
        >
          <template #actions>
            <WorkshopBookingActions
              :booking="booking"
              :busy="busyId === booking.id"
              @confirm="(note) => run(booking, () => confirmBooking(booking.id, note))"
              @decline="(note) => run(booking, () => declineBooking(booking.id, note))"
              @propose="(proposal) => run(booking, () => proposeNewTime(booking.id, proposal))"
              @complete="run(booking, () => completeBooking(booking.id))"
            />
          </template>
        </BookingCard>
      </div>
      <EmptyState v-else :icon="Inbox" title="No booking requests yet">
        New requests from customers will appear here.
      </EmptyState>
    </template>
  </section>
</template>

<style scoped>
.dashboard-error {
  color: var(--color-accent);
  font-size: 14px;
}
</style>

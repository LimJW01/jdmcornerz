<script setup>
import { computed } from 'vue'
import { Inbox, Store, TriangleAlert } from 'lucide-vue-next'
import BookingCard from '@/modules/workshops/components/BookingCard.vue'
import WorkshopBookingActions from '@/modules/workshops/components/WorkshopBookingActions.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useRowAction } from '@/shared/composables/useRowAction'
import { DASHBOARD_STATUS_ORDER } from '@/modules/workshops/constants/bookings'
import {
  completeBooking,
  confirmBooking,
  declineBooking,
  fetchWorkshopBookings,
  proposeNewTime,
} from '@backend/workshops/bookingService'
import { fetchManagedWorkshop } from '@backend/workshops/workshopService'
import { replaceById } from '@/shared/utils/collections'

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

// Requests that need an answer come first.
const sortedBookings = computed(() =>
  [...dashboard.value.bookings].sort(
    (a, b) => DASHBOARD_STATUS_ORDER.indexOf(a.status) - DASHBOARD_STATUS_ORDER.indexOf(b.status),
  ),
)

// Each action returns the updated booking, which then replaces the old one in the list.
const { busyId, run } = useRowAction((updated) => {
  dashboard.value.bookings = replaceById(dashboard.value.bookings, updated)
})
</script>

<template>
  <section>
    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load the dashboard. Please try again later.
    </EmptyState>
    <EmptyState
      v-else-if="!dashboard.workshop"
      :icon="Store"
      title-tag="h1"
      title="No workshop linked to this account"
    >
      Workshop owners get a dashboard here to confirm, reschedule and complete bookings. Register
      your workshop, and once it is approved its bookings appear here.
      <template #actions>
        <BaseButton :to="{ name: 'business-application' }">Register your business</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <h1>Booking requests</h1>
      <p class="page-subtitle">{{ dashboard.workshop.name }}</p>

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
              @confirm="
                (note) => run(booking, () => confirmBooking(booking.id, note), 'Booking confirmed')
              "
              @decline="
                (note) => run(booking, () => declineBooking(booking.id, note), 'Booking declined')
              "
              @propose="
                (proposal) =>
                  run(
                    booking,
                    () => proposeNewTime(booking.id, proposal),
                    'New time sent to the customer',
                  )
              "
              @complete="run(booking, () => completeBooking(booking.id), 'Marked as completed')"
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

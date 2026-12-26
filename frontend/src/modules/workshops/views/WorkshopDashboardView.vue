<script setup>
import { computed } from 'vue'
import { Inbox, TriangleAlert } from 'lucide-vue-next'
import NoBusinessYet from '@/modules/business/components/NoBusinessYet.vue'
import BookingCard from '@/modules/workshops/components/BookingCard.vue'
import WorkshopBookingActions from '@/modules/workshops/components/WorkshopBookingActions.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useReloadOnNotification } from '@/modules/notifications/composables/useReloadOnNotification'
import { useRowAction } from '@/shared/composables/useRowAction'
import { BOOKING_DASHBOARD_GROUPS } from '@/modules/workshops/constants/bookings'
import {
  completeBooking,
  confirmBooking,
  declineBooking,
  fetchWorkshopBookings,
  proposeNewTime,
} from '@backend/workshops/bookingService'
import { fetchManagedWorkshop } from '@backend/workshops/workshopService'
import { groupByStatus, replaceById } from '@/shared/utils/collections'

// Where a workshop answers its bookings.

const { user } = useAuth()

// Finds the workshop this account manages, then loads the bookings sent to it.
async function loadDashboard() {
  const workshop = await fetchManagedWorkshop(user.value.id)
  return { workshop, bookings: workshop ? await fetchWorkshopBookings(workshop.id) : [] }
}

const {
  data: dashboard,
  loading,
  error,
  reload,
} = useAsyncData(loadDashboard, { workshop: null, bookings: [] })
useReloadOnNotification(reload)

const groups = computed(() => groupByStatus(dashboard.value.bookings, BOOKING_DASHBOARD_GROUPS))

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
    <NoBusinessYet v-else-if="!dashboard.workshop" noun="workshop" />

    <template v-else>
      <div class="page-header">
        <div>
          <h1>Booking requests</h1>
          <p class="page-subtitle">{{ dashboard.workshop.name }}</p>
        </div>
        <div class="button-row">
          <BaseButton :to="{ name: 'edit-workshop' }">Edit your page</BaseButton>
          <BaseButton
            :to="{ name: 'workshop-detail', params: { id: dashboard.workshop.id } }"
            variant="ghost"
          >
            View it
          </BaseButton>
        </div>
      </div>

      <p v-if="!dashboard.workshop.photoPaths.length" class="notice">
        Your page has no photo of your shopfront yet. Customers look for it first, so add one under
        “Edit your page”.
      </p>

      <section v-for="group in groups" :key="group.title" class="list-group">
        <h2 class="section-title">{{ group.title }} ({{ group.items.length }})</h2>
        <div class="card-grid">
          <BookingCard
            v-for="booking in group.items"
            :key="booking.id"
            :booking="booking"
            audience="workshop"
          >
            <template v-if="['pending', 'confirmed'].includes(booking.status)" #actions>
              <WorkshopBookingActions
                :booking="booking"
                :busy="busyId === booking.id"
                @confirm="
                  (note) =>
                    run(booking, () => confirmBooking(booking.id, note), 'Booking confirmed')
                "
                @decline="
                  (note) =>
                    run(
                      booking,
                      () => declineBooking(booking.id, note),
                      'The customer has been told',
                    )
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
      </section>
      <EmptyState v-if="!groups.length" :icon="Inbox" title="No booking requests yet">
        New requests from customers will appear here, and you get a notification.
      </EmptyState>
    </template>
  </section>
</template>

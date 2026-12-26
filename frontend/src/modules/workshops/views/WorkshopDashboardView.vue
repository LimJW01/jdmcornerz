<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Inbox, TriangleAlert } from 'lucide-vue-next'
import NoBusinessYet from '@/modules/business/components/NoBusinessYet.vue'
import BookingCard from '@/modules/workshops/components/BookingCard.vue'
import WorkshopBookingActions from '@/modules/workshops/components/WorkshopBookingActions.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useAppointments } from '@/modules/notifications/composables/useAppointments'
import { useReloadOnNotification } from '@/modules/notifications/composables/useReloadOnNotification'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useRowAction } from '@/shared/composables/useRowAction'
import { BOOKING_DASHBOARD_GROUPS } from '@/modules/workshops/constants/bookings'
import {
  completeBooking,
  confirmBooking,
  declineBooking,
  fetchWorkshopBookings,
  proposeNewTime,
} from '@backend/workshops/bookingService'
import { fetchWorkshopOf, leaveWorkshop } from '@backend/workshops/workshopWorkerService'
import { groupByStatus, replaceById } from '@/shared/utils/collections'

// Where a workshop's manager answers its bookings, and its workers see them.

const router = useRouter()
const { user } = useAuth()
const { reload: reloadAppointments } = useAppointments()

// Finds the workshop this account manages or works at, then loads the bookings sent to it.
async function loadDashboard() {
  const workshop = await fetchWorkshopOf(user.value.id)
  return { workshop, bookings: workshop ? await fetchWorkshopBookings(workshop.id) : [] }
}

const {
  data: dashboard,
  loading,
  error,
  reload,
} = useAsyncData(loadDashboard, { workshop: null, bookings: [] })
useReloadOnNotification(reload)

const isManager = computed(() => dashboard.value.workshop?.managerId === user.value?.id)

const groups = computed(() => groupByStatus(dashboard.value.bookings, BOOKING_DASHBOARD_GROUPS))

// Each action returns the updated booking, which then replaces the old one in the list.
const { busyId, run } = useRowAction((updated) => {
  dashboard.value.bookings = replaceById(dashboard.value.bookings, updated)
})

// For a worker.
const { busyId: leavingId, run: runLeave } = useRowAction(() => {
  reloadAppointments() // takes the Dashboard tab out of the top bar
  router.push({ name: 'home' })
})

async function handleLeave() {
  const { workshop } = dashboard.value
  const confirmed = await askConfirm({
    title: `Leave ${workshop.name}?`,
    message: 'You can no longer see its bookings. To come back you need a new invite.',
    confirmLabel: 'Leave',
  })
  if (confirmed) {
    runLeave(workshop, () => leaveWorkshop(user.value.id), `You left ${workshop.name}`)
  }
}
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
          <h1>{{ isManager ? 'Booking requests' : 'Bookings' }}</h1>
          <p class="page-subtitle">{{ dashboard.workshop.name }}</p>
        </div>
        <div class="button-row">
          <BaseButton v-if="isManager" :to="{ name: 'edit-workshop' }">Edit your page</BaseButton>
          <BaseButton
            :to="{ name: 'workshop-detail', params: { id: dashboard.workshop.id } }"
            variant="ghost"
          >
            View page
          </BaseButton>
          <BaseButton
            v-if="!isManager"
            variant="ghost"
            :loading="leavingId !== null"
            @click="handleLeave"
          >
            Leave workshop
          </BaseButton>
        </div>
      </div>

      <p v-if="isManager && !dashboard.workshop.photoPaths.length" class="notice">
        Your page has no photo of your shopfront yet. Customers look for it first, so add one under
        “Edit your page”.
      </p>

      <EmptyState v-if="!dashboard.bookings.length" :icon="Inbox" title="No booking requests yet">
        New requests from customers will appear here.
      </EmptyState>
      <section v-for="group in groups" v-else :key="group.title" class="list-group">
        <h2 class="section-title">{{ group.title }} ({{ group.items.length }})</h2>
        <p v-if="!group.items.length" class="form-hint">{{ group.emptyText }}</p>
        <p v-else-if="group.hint" class="form-hint">{{ group.hint }}</p>
        <div class="card-grid">
          <BookingCard
            v-for="booking in group.items"
            :key="booking.id"
            :booking="booking"
            audience="workshop"
          >
            <template
              v-if="isManager && ['pending', 'confirmed'].includes(booking.status)"
              #actions
            >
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
    </template>
  </section>
</template>

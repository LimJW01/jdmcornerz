<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CarFront, Inbox, KeyRound, Pause, Play, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import RentalBookingCard from '@/modules/rentals/components/RentalBookingCard.vue'
import RentalCarCard from '@/modules/rentals/components/RentalCarCard.vue'
import RentalRequestActions from '@/modules/rentals/components/RentalRequestActions.vue'
import ReviewPrompt from '@/modules/reviews/components/ReviewPrompt.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useReloadOnNotification } from '@/modules/notifications/composables/useReloadOnNotification'
import { useRowAction } from '@/shared/composables/useRowAction'
import { MY_RENTALS_TABS } from '@/modules/rentals/constants/rentals'
import {
  acceptRentalBooking,
  cancelRentalBooking,
  fetchMyRentalTrips,
  fetchRentalRequests,
  rejectRentalBooking,
} from '@backend/rentals/rentalBookingService'
import {
  deleteRentalCar,
  fetchMyRentalCars,
  setRentalCarAvailable,
} from '@backend/rentals/rentalCarService'
import { fetchMyReviews, findReview } from '@backend/reviews/reviewService'

// My rentals, in three tabs:
//   Requests  requests and offers other people sent for my cars, to accept or decline
//   My cars   the cars I offer for rent: edit, pause or delete
//   My trips  the cars I asked to rent, their answers, and a review once a trip has ended
// "?tab=trips" in the address opens a tab directly (used by notifications).

const route = useRoute()
const router = useRouter()
const { user } = useAuth()

const tab = computed({
  get: () =>
    MY_RENTALS_TABS.some((t) => t.value === route.query.tab) ? route.query.tab : 'requests',
  set: (value) => router.replace({ query: { tab: value } }),
})

async function loadAll() {
  const [requests, cars, trips, reviews] = await Promise.all([
    fetchRentalRequests(user.value.id),
    fetchMyRentalCars(user.value.id),
    fetchMyRentalTrips(user.value.id),
    fetchMyReviews(user.value.id),
  ])
  return { requests, cars, trips, reviews }
}

const { data, loading, error, reload } = useAsyncData(loadAll, {
  requests: [],
  cars: [],
  trips: [],
  reviews: [],
})

useReloadOnNotification(reload)

// After each action, reload everything: one decision can change other requests too
// (accepting one declines the others for the same time).
const { busyId, run } = useRowAction(reload)

// Splits rental requests into groups, most urgent first; empty groups are not shown.
function groupBookings(bookings, titles) {
  const now = new Date().toISOString()
  const isWaiting = (b) => b.status === 'pending' && b.pickupAt > now
  const isComing = (b) => b.status === 'accepted' && b.returnAt > now
  return [
    { title: titles.waiting, bookings: bookings.filter(isWaiting) },
    { title: 'Upcoming', bookings: bookings.filter(isComing) },
    {
      title: 'Past and closed',
      bookings: bookings.filter((b) => !isWaiting(b) && !isComing(b)).reverse(),
    },
  ].filter((group) => group.bookings.length)
}

const requestGroups = computed(() =>
  groupBookings(data.value.requests, { waiting: 'Needs your answer' }),
)
const tripGroups = computed(() =>
  groupBookings(data.value.trips, { waiting: 'Waiting for the owner' }),
)

const waitingCount = computed(
  () => requestGroups.value.find((g) => g.title === 'Needs your answer')?.bookings.length ?? 0,
)

// Both sides can change their mind until the pick-up time.
function canChange(booking) {
  return (
    ['pending', 'accepted'].includes(booking.status) && booking.pickupAt > new Date().toISOString()
  )
}

// An accepted rental can be rated once the car has been returned (the database agrees).
function hasEnded(trip) {
  return trip.status === 'accepted' && trip.returnAt <= new Date().toISOString()
}

function handleReviewed(review) {
  data.value.reviews.push(review)
}

// ---------- Owner ----------
function handleAccept(booking, note) {
  run(booking, () => acceptRentalBooking(booking.id, note), 'Accepted. The renter has been told.')
}

function handleReject(booking, note) {
  run(booking, () => rejectRentalBooking(booking.id, note), 'The renter has been told')
}

function toggleAvailable(car) {
  run(
    car,
    () => setRentalCarAvailable(car.id, !car.isAvailable),
    car.isAvailable ? 'Paused: nobody can book it for now' : 'Open for bookings again',
  )
}

async function handleDeleteCar(car) {
  const confirmed = await askConfirm({
    title: `Delete ${car.title}?`,
    message:
      'The car and its photos are removed, and its rental requests are cancelled, also the ones ' +
      'you accepted. The renters are told. This cannot be undone.',
    confirmLabel: 'Delete',
  })
  if (!confirmed) return
  run(car, () => deleteRentalCar(car), 'Rental car deleted')
}

// ---------- Renter ----------
async function handleCancelTrip(trip) {
  const confirmed = await askConfirm({
    title: 'Cancel this rental?',
    message: 'The owner will be told. You can send a new request later.',
    confirmLabel: 'Cancel rental',
  })
  if (!confirmed) return
  run(trip, () => cancelRentalBooking(trip.id), 'Rental cancelled')
}
</script>

<template>
  <section>
    <div class="page-header">
      <div>
        <h1>My rentals</h1>
        <p class="page-subtitle">
          Requests for your cars, the cars you offer, and the cars you are renting.
        </p>
      </div>
      <BaseButton :to="{ name: 'new-rental-car' }">List a car for rent</BaseButton>
    </div>

    <div class="my-rentals__tabs" role="tablist">
      <button
        v-for="option in MY_RENTALS_TABS"
        :key="option.value"
        type="button"
        role="tab"
        class="my-rentals__tab"
        :class="{ 'my-rentals__tab--on': tab === option.value }"
        :aria-selected="tab === option.value"
        @click="tab = option.value"
      >
        {{ option.label }}
        <span v-if="option.value === 'requests' && waitingCount" class="my-rentals__count">
          {{ waitingCount }}
        </span>
      </button>
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load your rentals. Please try again later.
    </EmptyState>

    <!-- Requests for my cars -->
    <template v-else-if="tab === 'requests'">
      <section v-for="group in requestGroups" :key="group.title" class="my-rentals__group">
        <h2 class="section-title">{{ group.title }} ({{ group.bookings.length }})</h2>
        <div class="card-grid">
          <RentalBookingCard
            v-for="booking in group.bookings"
            :key="booking.id"
            :booking="booking"
            audience="owner"
          >
            <template v-if="canChange(booking)" #actions>
              <RentalRequestActions
                :booking="booking"
                :busy="busyId === booking.id"
                @accept="(note) => handleAccept(booking, note)"
                @reject="(note) => handleReject(booking, note)"
              />
            </template>
          </RentalBookingCard>
        </div>
      </section>
      <EmptyState v-if="!requestGroups.length" :icon="Inbox" title="No requests yet">
        When someone asks to rent one of your cars, or makes an offer, it appears here and you get a
        notification.
      </EmptyState>
    </template>

    <!-- My cars for rent -->
    <template v-else-if="tab === 'cars'">
      <div v-if="data.cars.length" class="card-grid">
        <RentalCarCard v-for="car in data.cars" :key="car.id" :car="car" show-status>
          <template #actions>
            <BaseButton :to="{ name: 'edit-rental-car', params: { id: car.id } }" variant="ghost">
              Edit
            </BaseButton>
            <BaseButton variant="ghost" :disabled="busyId === car.id" @click="toggleAvailable(car)">
              <component :is="car.isAvailable ? Pause : Play" :size="15" />
              {{ car.isAvailable ? 'Pause' : 'Open again' }}
            </BaseButton>
            <BaseButton variant="ghost" :disabled="busyId === car.id" @click="handleDeleteCar(car)">
              Delete
            </BaseButton>
          </template>
        </RentalCarCard>
      </div>
      <EmptyState v-else :icon="KeyRound" title="No cars for rent yet">
        List a car and let renters book it, or make you an offer.
        <template #actions>
          <BaseButton :to="{ name: 'new-rental-car' }">List your first car</BaseButton>
        </template>
      </EmptyState>
    </template>

    <!-- My trips -->
    <template v-else>
      <section v-for="group in tripGroups" :key="group.title" class="my-rentals__group">
        <h2 class="section-title">{{ group.title }} ({{ group.bookings.length }})</h2>
        <div class="card-grid">
          <RentalBookingCard
            v-for="trip in group.bookings"
            :key="trip.id"
            :booking="trip"
            audience="renter"
          >
            <template v-if="canChange(trip) || hasEnded(trip)" #actions>
              <ReviewPrompt
                v-if="hasEnded(trip)"
                kind="rental"
                :source-id="trip.id"
                :review="findReview(data.reviews, 'rental', trip.id)"
                @reviewed="handleReviewed"
              />
              <BaseButton
                v-else
                variant="ghost"
                :disabled="busyId === trip.id"
                @click="handleCancelTrip(trip)"
              >
                Cancel rental
              </BaseButton>
            </template>
          </RentalBookingCard>
        </div>
      </section>
      <EmptyState v-if="!tripGroups.length" :icon="CarFront" title="No trips yet">
        Find a car, pick your dates, and send a request or an offer.
        <template #actions>
          <BaseButton :to="{ name: 'rental-cars' }">Browse rental cars</BaseButton>
        </template>
      </EmptyState>
    </template>
  </section>
</template>

<style scoped>
.my-rentals__tabs {
  display: inline-flex;
  gap: 4px;
  margin-bottom: var(--space-6);
  padding: 4px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-card);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

.my-rentals__tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 18px;
  border: 0;
  border-radius: var(--radius-pill);
  background: none;
  color: var(--color-text-muted);
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.my-rentals__tab--on {
  background: var(--gradient-brand);
  color: #fff;
  box-shadow: var(--shadow-glow);
}

.my-rentals__count {
  min-width: 20px;
  padding: 0 6px;
  border-radius: var(--radius-pill);
  background: var(--color-accent);
  color: #fff;
  font-size: 12px;
  line-height: 20px;
  text-align: center;
}

.my-rentals__tab--on .my-rentals__count {
  background: #fff;
  color: var(--color-accent);
}

.my-rentals__group + .my-rentals__group {
  margin-top: var(--space-8);
}
</style>

<script setup>
import { computed } from 'vue'
import { CalendarDays, TriangleAlert } from 'lucide-vue-next'
import BookingCard from '@/components/bookings/BookingCard.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import BookingReview from '@/components/reviews/BookingReview.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { askConfirm } from '@/composables/useConfirm'
import { useAuth } from '@/composables/useAuth'
import { useRowAction } from '@/composables/useRowAction'
import { CANCELLABLE_STATUSES } from '@/constants/bookings'
import { acceptProposedTime, cancelBooking, fetchMyBookings } from '@/services/bookingService'
import { fetchMyReviews } from '@/services/reviewService'
import { replaceById } from '@/utils/collections'

const { user } = useAuth()

const { data: bookings, loading, error } = useAsyncData(() => fetchMyBookings(user.value.id))
const { data: reviews } = useAsyncData(() => fetchMyReviews(user.value.id))

// The bookings in three groups, most urgent first; empty groups are not shown.
// "Needs your answer": the workshop suggested another time. Upcoming: soonest first. Past: newest first.
const sections = computed(() => {
  const byDate = (a, b) => a.preferredDate.localeCompare(b.preferredDate)
  const withStatus = (statuses) => bookings.value.filter((b) => statuses.includes(b.status))
  return [
    { title: 'Needs your answer', bookings: withStatus(['rescheduled']).sort(byDate) },
    { title: 'Upcoming', bookings: withStatus(['pending', 'confirmed']).sort(byDate) },
    {
      title: 'Past',
      bookings: withStatus(['completed', 'declined', 'cancelled']).sort((a, b) => byDate(b, a)),
    },
  ].filter((section) => section.bookings.length)
})

// The review the user already wrote for a booking, or null.
function reviewFor(booking) {
  return reviews.value.find((review) => review.bookingId === booking.id) ?? null
}

function handleReviewed(review) {
  reviews.value.push(review)
}

// Each action returns the updated booking, which then replaces the old one in the list.
const { busyId, run } = useRowAction((updated) => {
  bookings.value = replaceById(bookings.value, updated)
})

async function handleCancel(booking) {
  const confirmed = await askConfirm({
    title: 'Cancel this booking?',
    message: `${booking.workshop.name} will be told you are not coming.`,
    confirmLabel: 'Cancel booking',
  })
  if (!confirmed) return
  run(booking, () => cancelBooking(booking.id), 'Booking cancelled')
}

function handleAccept(booking) {
  run(booking, () => acceptProposedTime(booking), 'New time accepted')
}
</script>

<template>
  <section>
    <h1>My bookings</h1>
    <p class="page-subtitle">Your service appointment requests and their status.</p>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load your bookings. Please try again later.
    </EmptyState>
    <template v-else-if="bookings.length">
      <section v-for="section in sections" :key="section.title" class="my-bookings__section">
        <h2 class="section-title">{{ section.title }} ({{ section.bookings.length }})</h2>
        <div class="card-grid">
          <BookingCard
            v-for="booking in section.bookings"
            :key="booking.id"
            :booking="booking"
            audience="customer"
          >
            <template #actions>
              <BaseButton
                v-if="booking.status === 'rescheduled'"
                :disabled="busyId === booking.id"
                @click="handleAccept(booking)"
              >
                Accept new time
              </BaseButton>
              <BaseButton
                v-if="CANCELLABLE_STATUSES.includes(booking.status)"
                variant="ghost"
                :disabled="busyId === booking.id"
                @click="handleCancel(booking)"
              >
                Cancel booking
              </BaseButton>
              <BookingReview
                v-if="booking.status === 'completed'"
                :booking-id="booking.id"
                :review="reviewFor(booking)"
                @reviewed="handleReviewed"
              />
            </template>
          </BookingCard>
        </div>
      </section>
    </template>
    <EmptyState v-else :icon="CalendarDays" title="No bookings yet">
      Find a trusted workshop and book your first service.
      <template #actions>
        <BaseButton :to="{ name: 'workshops' }">Find a workshop</BaseButton>
      </template>
    </EmptyState>
  </section>
</template>

<style scoped>
.my-bookings__section + .my-bookings__section {
  margin-top: var(--space-8);
}
</style>

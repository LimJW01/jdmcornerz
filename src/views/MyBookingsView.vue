<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { CalendarDays, TriangleAlert } from 'lucide-vue-next'
import BookingCard from '@/components/bookings/BookingCard.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { useAuth } from '@/composables/useAuth'
import BookingReview from '@/components/reviews/BookingReview.vue'
import { acceptProposedTime, cancelBooking, fetchMyBookings } from '@/services/bookingService'
import { fetchMyReviews } from '@/services/reviewService'

const route = useRoute()
const { user } = useAuth()

const { data: bookings, loading, error } = useAsyncData(() => fetchMyBookings(user.value.id))
const { data: reviews } = useAsyncData(() => fetchMyReviews(user.value.id))

// The review the user already wrote for a booking, or null.
function reviewFor(booking) {
  return reviews.value.find((review) => review.bookingId === booking.id) ?? null
}

function handleReviewed(review) {
  reviews.value.push(review)
}

const justBooked = route.query.booked === '1'
const busyId = ref(null)
const actionError = ref('')

// A booking can be cancelled until the workshop has declined it or it is finished.
const CANCELLABLE = ['pending', 'confirmed', 'rescheduled']

function replaceBooking(updated) {
  bookings.value = bookings.value.map((b) => (b.id === updated.id ? updated : b))
}

// Runs one action on a booking and shows the result, or an error message.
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

function handleCancel(booking) {
  if (!confirm('Cancel this booking?')) return
  run(booking, () => cancelBooking(booking.id))
}

function handleAccept(booking) {
  run(booking, () => acceptProposedTime(booking))
}
</script>

<template>
  <section>
    <h1>My bookings</h1>
    <p class="page-subtitle">Your service appointment requests and their status.</p>

    <p v-if="justBooked" class="bookings-success">
      ✔ Request sent. The workshop will confirm or suggest another time.
    </p>
    <p v-if="actionError" class="bookings-error">{{ actionError }}</p>

    <EmptyState v-if="loading" loading>Loading your bookings...</EmptyState>
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load your bookings. Please try again later.
    </EmptyState>
    <div v-else-if="bookings.length" class="card-grid">
      <BookingCard
        v-for="booking in bookings"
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
            v-if="CANCELLABLE.includes(booking.status)"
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
    <EmptyState v-else :icon="CalendarDays" title="No bookings yet">
      Find a trusted workshop and book your first service.
      <template #actions>
        <BaseButton to="/workshops">Find a workshop</BaseButton>
      </template>
    </EmptyState>
  </section>
</template>

<style scoped>
.bookings-success {
  color: var(--color-success);
  font-size: 14px;
}

.bookings-error {
  color: var(--color-accent);
  font-size: 14px;
}
</style>

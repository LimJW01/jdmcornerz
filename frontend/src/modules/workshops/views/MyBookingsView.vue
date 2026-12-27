<script setup>
import { computed } from 'vue'
import { CalendarDays, TriangleAlert } from 'lucide-vue-next'
import BookingCard from '@/modules/workshops/components/BookingCard.vue'
import ServiceAppointmentCard from '@/modules/carServices/components/ServiceAppointmentCard.vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import ReviewPrompt from '@/modules/reviews/components/ReviewPrompt.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { askConfirm } from '@/shared/composables/useConfirm'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useReloadOnNotification } from '@/modules/notifications/composables/useReloadOnNotification'
import { useRowAction } from '@/shared/composables/useRowAction'
import { CANCELLABLE_STATUSES } from '@/modules/workshops/constants/bookings'
import {
  acceptProposedTime,
  cancelBooking,
  fetchMyBookings,
} from '@backend/workshops/bookingService'
import { fetchMyReviews, findReview } from '@backend/reviews/reviewService'
import {
  cancelServiceAppointment,
  fetchMyServiceAppointments,
} from '@backend/carServices/serviceAppointmentService'
import { replaceById } from '@/shared/utils/collections'
import { toIsoDate, todayIsoDate } from '@/shared/utils/dates'
import { t } from '@/shared/composables/useLanguage'

const { user } = useAuth()
const today = todayIsoDate()

const {
  data: bookings,
  loading,
  error,
  reload: reloadBookings,
} = useAsyncData(() => fetchMyBookings(user.value.id))
const { data: reviews } = useAsyncData(() => fetchMyReviews(user.value.id))
const {
  data: appointments,
  loading: loadingAppointments,
  error: appointmentsError,
  reload: reloadAppointments,
} = useAsyncData(() => fetchMyServiceAppointments(user.value.id))
useReloadOnNotification(() => Promise.all([reloadBookings(), reloadAppointments()]))

// The bookings in three groups, most urgent first; empty groups are not shown.
// "Needs your answer": the workshop suggested another time. Upcoming: soonest first. Past: newest first.
function sectionOf(booking) {
  if (booking.status === 'rescheduled') return t('Needs your answer')
  const isOpen = ['pending', 'confirmed'].includes(booking.status)
  return isOpen && booking.preferredDate >= today ? t('Upcoming') : t('Past')
}

const sections = computed(() => {
  const byDate = (a, b) => a.preferredDate.localeCompare(b.preferredDate)
  const inSection = (title) => bookings.value.filter((b) => sectionOf(b) === title).sort(byDate)
  return [
    { title: t('Needs your answer'), bookings: inSection(t('Needs your answer')) },
    { title: t('Upcoming'), bookings: inSection(t('Upcoming')) },
    { title: t('Past'), bookings: inSection(t('Past')).reverse() },
  ].filter((section) => section.bookings.length)
})

function handleReviewed(review) {
  reviews.value.push(review)
}

// Each action returns the updated booking, which then replaces the old one in the list.
const { busyId, run } = useRowAction((updated) => {
  bookings.value = replaceById(bookings.value, updated)
})

async function handleCancel(booking) {
  const confirmed = await askConfirm({
    title: t('Cancel this booking?'),
    message: t('{name} will be told you are not coming.', { name: booking.workshop.name }),
    confirmLabel: t('Cancel booking'),
  })
  if (!confirmed) return
  run(booking, () => cancelBooking(booking.id), t('Booking cancelled'))
}

function handleAccept(booking) {
  run(booking, () => acceptProposedTime(booking), t('New time accepted'))
}

// ---------- Car service appointments (road tax, insurance, inspection, JPJ runner, towing) ----------
// Open ones from today onwards first (soonest first), then the rest (newest first). A tow asked for
// "as soon as possible" is booked for that very moment, so today counts as still to come.
const sortedAppointments = computed(() => {
  const isComing = (a) =>
    ['pending', 'confirmed'].includes(a.status) && toIsoDate(new Date(a.appointmentAt)) >= today
  return [
    ...appointments.value.filter(isComing),
    ...appointments.value.filter((a) => !isComing(a)).reverse(),
  ]
})

// Waiting for the vendor: any time. Confirmed: until the appointment time (the database agrees).
function canCancelAppointment(appointment) {
  return (
    appointment.status === 'pending' ||
    (appointment.status === 'confirmed' && appointment.appointmentAt > new Date().toISOString())
  )
}

const { busyId: busyAppointmentId, run: runAppointmentAction } = useRowAction((updated) => {
  appointments.value = replaceById(appointments.value, updated)
})

async function handleCancelAppointment(appointment) {
  const confirmed = await askConfirm({
    title: t('Cancel this appointment?'),
    message: t('{name} will be told you are not coming.', { name: appointment.vendor.name }),
    confirmLabel: t('Cancel appointment'),
  })
  if (!confirmed) return
  runAppointmentAction(
    appointment,
    () => cancelServiceAppointment(appointment.id),
    t('Appointment cancelled'),
  )
}
</script>

<template>
  <section>
    <h1>{{ t('My bookings') }}</h1>
    <p class="page-subtitle">
      {{ t('Your workshop bookings and car service appointments, and where each one stands.') }}
    </p>

    <LoadingSkeleton v-if="loading || loadingAppointments" />
    <EmptyState v-else-if="error || appointmentsError" tone="error" :icon="TriangleAlert">
      {{ t('Could not load your bookings. Please try again later.') }}
    </EmptyState>
    <template v-else-if="bookings.length || appointments.length">
      <section v-if="appointments.length" class="list-group">
        <h2 class="section-title">
          {{ t('Car services ({count})', { count: appointments.length }) }}
        </h2>
        <div class="card-grid">
          <ServiceAppointmentCard
            v-for="appointment in sortedAppointments"
            :key="appointment.id"
            :appointment="appointment"
            audience="customer"
          >
            <template
              v-if="canCancelAppointment(appointment) || appointment.status === 'completed'"
              #actions
            >
              <BaseButton
                v-if="canCancelAppointment(appointment)"
                variant="ghost"
                :disabled="busyAppointmentId === appointment.id"
                @click="handleCancelAppointment(appointment)"
              >
                {{ t('Cancel appointment') }}
              </BaseButton>
              <ReviewPrompt
                v-else
                kind="service"
                :source-id="appointment.id"
                :review="findReview(reviews, 'service', appointment.id)"
                @reviewed="handleReviewed"
              />
            </template>
          </ServiceAppointmentCard>
        </div>
      </section>
      <section v-for="section in sections" :key="section.title" class="list-group">
        <h2 class="section-title">{{ section.title }} ({{ section.bookings.length }})</h2>
        <div class="card-grid">
          <BookingCard v-for="booking in section.bookings" :key="booking.id" :booking="booking">
            <template #actions>
              <BaseButton
                v-if="booking.status === 'rescheduled'"
                :disabled="busyId === booking.id"
                @click="handleAccept(booking)"
              >
                {{ t('Accept new time') }}
              </BaseButton>
              <BaseButton
                v-if="CANCELLABLE_STATUSES.includes(booking.status)"
                variant="ghost"
                :disabled="busyId === booking.id"
                @click="handleCancel(booking)"
              >
                {{ t('Cancel booking') }}
              </BaseButton>
              <ReviewPrompt
                v-if="booking.status === 'completed'"
                kind="workshop"
                :source-id="booking.id"
                :review="findReview(reviews, 'workshop', booking.id)"
                @reviewed="handleReviewed"
              />
            </template>
          </BookingCard>
        </div>
      </section>
    </template>
    <EmptyState v-else :icon="CalendarDays" :title="t('No bookings yet')">
      {{ t('Find a trusted workshop and book your first service.') }}
      <template #actions>
        <BaseButton :to="{ name: 'workshops' }">{{ t('Find a workshop') }}</BaseButton>
      </template>
    </EmptyState>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { MapPin } from 'lucide-vue-next'
import AppointmentCard from '@/shared/components/AppointmentCard.vue'
import { BOOKING_STATUS } from '@/modules/workshops/constants/bookings'
import { formatDate, formatPrice, formatTimeOfDay } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// One workshop booking as the customer sees it (the workshop sees WorkshopJob). The page decides which buttons to show by filling the "actions" slot.
const props = defineProps({
  booking: { type: Object, required: true },
})

// Requested > Confirmed > Done; declined and cancelled bookings stop instead.
const STEP_OF = { pending: 0, rescheduled: 0, confirmed: 1, completed: 2 }
const STOPPED = {
  get declined() {
    return t('The workshop could not take this booking')
  },
  get cancelled() {
    return t('Cancelled')
  },
}

const time = computed(() => formatTimeOfDay(props.booking.preferredTime))

// The start of a WhatsApp chat about this booking.
const message = computed(() => {
  const { carName, preferredDate } = props.booking
  return t('Hi, this is about my {carName} booking on {date}, {time}.', {
    carName,
    date: formatDate(preferredDate),
    time: time.value,
  })
})
</script>

<template>
  <AppointmentCard
    :date="booking.preferredDate"
    :time="time"
    :title="booking.workshop.name"
    :subtitle="`${booking.workshop.area}, ${t(booking.workshop.state)}`"
    :icon="MapPin"
    :phone="booking.workshop.contactPhone"
    :message="message"
    :status="BOOKING_STATUS[booking.status]"
    :step="STEP_OF[booking.status] ?? 0"
    :stopped="STOPPED[booking.status] ?? ''"
  >
    <div class="appointment-row">
      <span>{{ t('Car') }}</span> <strong>{{ booking.carName }}</strong>
    </div>
    <div class="appointment-row">
      <span>{{ t('Needs') }}</span> <strong>{{ booking.problem }}</strong>
    </div>

    <div v-if="booking.quotedPrice" class="appointment-row">
      <span>{{ t('Quote') }}</span> <strong>{{ formatPrice(booking.quotedPrice) }}</strong>
    </div>

    <template #notes>
      <p v-if="booking.status === 'rescheduled'" class="appointment-note booking-card__proposal">
        <strong>{{ t('New time suggested') }}</strong>
        {{ formatDate(booking.proposedDate) }}, {{ formatTimeOfDay(booking.proposedTime) }}
      </p>
      <p v-if="booking.workshopNote" class="appointment-note">
        <strong>{{ t('From the workshop') }}</strong>
        {{ booking.workshopNote }}
      </p>
    </template>

    <template v-if="$slots.actions" #actions>
      <slot name="actions" />
    </template>
  </AppointmentCard>
</template>

<style scoped>
/* A suggested new time stands out in the warning colour. */
.booking-card__proposal {
  background: var(--color-warning-bg);
  color: var(--color-warning-text);
  font-weight: 600;
}
</style>

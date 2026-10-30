<script setup>
import { computed } from 'vue'
import { CalendarClock, CarFront, MapPin, Phone, Wrench } from 'lucide-vue-next'
import AppointmentCard from '@/shared/components/AppointmentCard.vue'
import { BOOKING_STATUS } from '@/modules/workshops/constants/bookings'
import { formatDate, formatTimeOfDay } from '@/shared/utils/format'

// Shows one workshop booking. The page decides which buttons to show by filling the "actions" slot.
//   audience="customer": the title is the workshop's name
//   audience="workshop": the title is the customer's name, with their phone number
const props = defineProps({
  booking: { type: Object, required: true },
  audience: {
    type: String,
    required: true,
    validator: (v) => ['customer', 'workshop'].includes(v),
  },
})

// Requested > Confirmed > Done; declined and cancelled bookings stop instead.
const STEP_OF = { pending: 0, rescheduled: 0, confirmed: 1, completed: 2 }
const STOPPED = { declined: 'The workshop could not take this booking', cancelled: 'Cancelled' }

const isCustomer = computed(() => props.audience === 'customer')
</script>

<template>
  <AppointmentCard
    :date="booking.preferredDate"
    :time="formatTimeOfDay(booking.preferredTime)"
    :title="isCustomer ? booking.workshop.name : booking.customerName"
    :subtitle="
      isCustomer ? `${booking.workshop.area}, ${booking.workshop.state}` : booking.contactPhone
    "
    :icon="isCustomer ? MapPin : Phone"
    :status="BOOKING_STATUS[booking.status]"
    :step="STEP_OF[booking.status] ?? 0"
    :stopped="STOPPED[booking.status] ?? ''"
    theme="cool"
  >
    <div class="appointment-row">
      <CarFront :size="15" /> <span>Car</span> <strong>{{ booking.carName }}</strong>
    </div>
    <div class="appointment-row">
      <Wrench :size="15" /> <span>Needs</span> <strong>{{ booking.problem }}</strong>
    </div>

    <template #notes>
      <p v-if="booking.status === 'rescheduled'" class="appointment-note booking-card__proposal">
        <strong>New time suggested</strong>
        <CalendarClock :size="14" />
        {{ formatDate(booking.proposedDate) }}, {{ formatTimeOfDay(booking.proposedTime) }}
      </p>
      <p v-if="booking.workshopNote" class="appointment-note">
        <strong>{{ isCustomer ? 'From the workshop' : 'Your note' }}</strong>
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

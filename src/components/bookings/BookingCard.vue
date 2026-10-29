<script setup>
import { Clock, MapPin, MessageSquare, Phone } from 'lucide-vue-next'
import BaseCard from '@/components/common/BaseCard.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { BOOKING_STATUS } from '@/constants/bookings'
import { formatDate, formatTimeOfDay } from '@/utils/format'

// Shows one booking. The page decides which buttons to show by filling the "actions" slot.
//   audience="customer": the title is the workshop's name
//   audience="workshop": the title is the customer's name, with their phone number
defineProps({
  booking: { type: Object, required: true },
  audience: {
    type: String,
    required: true,
    validator: (v) => ['customer', 'workshop'].includes(v),
  },
})
</script>

<template>
  <BaseCard>
    <header class="title-row">
      <h3 v-if="audience === 'customer'" class="card-title">{{ booking.workshop.name }}</h3>
      <h3 v-else class="card-title">{{ booking.customerName }}</h3>
      <StatusBadge v-bind="BOOKING_STATUS[booking.status]" />
    </header>

    <p v-if="audience === 'workshop'" class="card-meta">
      <span><Phone :size="14" /> {{ booking.contactPhone }}</span>
    </p>
    <p v-else class="card-meta">
      <span><MapPin :size="14" /> {{ booking.workshop.area }}, {{ booking.workshop.state }}</span>
    </p>

    <dl class="spec-list booking-details">
      <dt>Car</dt>
      <dd>{{ booking.carName }}</dd>
      <dt>When</dt>
      <dd>{{ formatDate(booking.preferredDate) }}, {{ formatTimeOfDay(booking.preferredTime) }}</dd>
      <dt>Problem</dt>
      <dd>{{ booking.problem }}</dd>
    </dl>

    <p v-if="booking.status === 'rescheduled'" class="booking-proposal">
      <Clock :size="15" /> Workshop suggests:
      <strong
        >{{ formatDate(booking.proposedDate) }}, {{ formatTimeOfDay(booking.proposedTime) }}</strong
      >
    </p>
    <p v-if="booking.workshopNote" class="booking-note">
      <MessageSquare :size="15" /> Workshop note: {{ booking.workshopNote }}
    </p>

    <template #footer>
      <slot name="actions" />
    </template>
  </BaseCard>
</template>

<style scoped>
.booking-details {
  margin: var(--space-1) 0 0;
}

.booking-details dd {
  overflow-wrap: anywhere;
}

.booking-proposal,
.booking-note {
  margin: var(--space-1) 0 0;
  font-size: 14px;
}

.booking-proposal {
  color: var(--color-warning-text);
}
</style>

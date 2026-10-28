<script setup>
import { Clock, MapPin, MessageSquare, Phone } from 'lucide-vue-next'
import BookingStatusBadge from '@/components/bookings/BookingStatusBadge.vue'
import BaseCard from '@/components/common/BaseCard.vue'
import { slotLabel } from '@/constants/bookings'
import { formatDate } from '@/utils/format'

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
    <header class="booking-header">
      <h3 v-if="audience === 'customer'">{{ booking.workshop.name }}</h3>
      <h3 v-else>{{ booking.customerName }}</h3>
      <BookingStatusBadge :status="booking.status" />
    </header>

    <p v-if="audience === 'workshop'" class="booking-meta">
      <Phone :size="14" /> {{ booking.contactPhone }}
    </p>
    <p v-else class="booking-meta">
      <MapPin :size="14" /> {{ booking.workshop.area }}, {{ booking.workshop.state }}
    </p>

    <dl class="booking-details">
      <dt>Car</dt>
      <dd>{{ booking.carName }}</dd>
      <dt>When</dt>
      <dd>{{ formatDate(booking.preferredDate) }}, {{ slotLabel(booking.preferredSlot) }}</dd>
      <dt>Problem</dt>
      <dd>{{ booking.problem }}</dd>
    </dl>

    <p v-if="booking.status === 'rescheduled'" class="booking-proposal">
      <Clock :size="15" /> Workshop suggests:
      <strong>{{ formatDate(booking.proposedDate) }}, {{ slotLabel(booking.proposedSlot) }}</strong>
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
.booking-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-2);
}

h3 {
  margin: 0;
  font-size: 17px;
}

.booking-meta {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 13px;
}

.booking-details {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--space-1) var(--space-3);
  margin: var(--space-1) 0 0;
  font-size: 14px;
}

dt {
  color: var(--color-text-muted);
}

dd {
  margin: 0;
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

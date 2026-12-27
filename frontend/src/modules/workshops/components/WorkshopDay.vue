<script setup>
import { computed } from 'vue'
import WorkshopJob from '@/modules/workshops/components/WorkshopJob.vue'
import { BOOKING_STATUS, WORKSHOP_TIME_SLOTS } from '@/modules/workshops/constants/bookings'
import { bookedSlotsOn, isAgreed } from '@/modules/workshops/utils/bookedSlots'
import { todayIsoDate, toTimeOfDay } from '@/shared/utils/dates'
import { formatTimeOfDay } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// One day at a workshop, slot by slot: the jobs, the times someone is waiting for, and what is
// still free. Free times that have already passed today are left out.
const props = defineProps({
  day: { type: String, required: true }, // "2026-12-27"
  bookings: { type: Array, required: true },
  canAnswer: { type: Boolean, default: false },
})

const emit = defineEmits(['updated'])

const booked = computed(() => bookedSlotsOn(props.bookings, props.day))

const rows = computed(() => {
  const now = props.day === todayIsoDate() ? toTimeOfDay(new Date()) : ''
  const free = WORKSHOP_TIME_SLOTS.flatMap((group) => group.times).filter(
    (time) => time > now && !booked.value.some((slot) => slot.time === time),
  )
  return [...booked.value, ...free.map((time) => ({ time }))].sort((a, b) =>
    a.time.localeCompare(b.time),
  )
})
</script>

<template>
  <p v-if="!booked.length" class="form-hint">{{ t('Nothing booked for this day.') }}</p>
  <ol v-else class="workshop-day">
    <li
      v-for="{ time, booking } in rows"
      :key="booking?.id ?? time"
      class="workshop-day__slot"
      :class="{ 'workshop-day__slot--job': booking && isAgreed(booking) }"
    >
      <span class="workshop-day__time">{{ formatTimeOfDay(time) }}</span>
      <span v-if="!booking">{{ t('Free') }}</span>
      <WorkshopJob
        v-else-if="isAgreed(booking)"
        :booking="booking"
        :can-answer="canAnswer"
        @updated="(updated) => emit('updated', updated)"
      />
      <span v-else class="workshop-day__waiting">
        {{ booking.carName }}, {{ BOOKING_STATUS[booking.status].label.toLowerCase() }}
      </span>
    </li>
  </ol>
</template>

<style scoped>
.workshop-day {
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--color-border);
  list-style: none;
}

.workshop-day__slot {
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr);
  gap: var(--space-3);
  padding: 9px 0;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 14px;
}

.workshop-day__slot--job {
  padding: 18px 0;
  color: var(--color-text);
  font-size: 15px;
}

.workshop-day__slot--job .workshop-day__time {
  font-weight: 600;
}

.workshop-day__time {
  font-variant-numeric: tabular-nums;
}

.workshop-day__waiting {
  color: var(--color-amber);
  overflow-wrap: anywhere;
}

@media (max-width: 560px) {
  .workshop-day__slot {
    grid-template-columns: 66px minmax(0, 1fr);
  }
}
</style>

<script setup>
import { computed } from 'vue'
import { WORKSHOP_TIME_SLOTS } from '@/modules/workshops/constants/bookings'
import { todayIsoDate, toTimeOfDay } from '@/shared/utils/dates'
import { formatTimeOfDay } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// Picks a workshop time slot ("10:00") as a grid of buttons, grouped into morning, afternoon and
// evening. Slots someone else has are marked "Booked"; on today's date, times that have passed
// are greyed out. v-model holds the chosen time, or '' when none is chosen.
//   <TimeSlotPicker v-model="time" :date="date" :taken="['10:00']" required />
const props = defineProps({
  date: { type: String, required: true }, // "2026-11-06"
  taken: { type: Array, default: () => [] }, // times already booked that day
  loading: { type: Boolean, default: false },
  required: { type: Boolean, default: false },
})

const time = defineModel({ type: String, default: '' })

const now = computed(() => (props.date === todayIsoDate() ? toTimeOfDay(new Date()) : ''))

function stateOf(slot) {
  if (props.taken.includes(slot)) return 'taken'
  if (now.value && slot <= now.value) return 'past'
  return slot === time.value ? 'chosen' : 'free'
}

const freeCount = computed(
  () =>
    WORKSHOP_TIME_SLOTS.flatMap((g) => g.times).filter(
      (t) => stateOf(t) !== 'taken' && stateOf(t) !== 'past',
    ).length,
)
</script>

<template>
  <div class="time-slot-picker" :class="{ 'time-slot-picker--loading': loading }">
    <div v-for="group in WORKSHOP_TIME_SLOTS" :key="group.group" class="time-slot-picker__group">
      <span class="time-slot-picker__label">{{ group.group }}</span>
      <div
        class="time-slot-picker__slots"
        role="radiogroup"
        :aria-label="t('{group} times', { group: group.group })"
      >
        <button
          v-for="slot in group.times"
          :key="slot"
          type="button"
          role="radio"
          class="time-slot-picker__slot"
          :class="`time-slot-picker__slot--${stateOf(slot)}`"
          :aria-checked="slot === time"
          :disabled="['taken', 'past'].includes(stateOf(slot))"
          @click="time = slot"
        >
          {{ formatTimeOfDay(slot) }}
          <small v-if="stateOf(slot) === 'taken'">{{ t('Booked') }}</small>
        </button>
      </div>
    </div>

    <p v-if="!loading && !freeCount" class="time-slot-picker__none">
      {{ t('This day is fully booked. Please try another date.') }}
    </p>

    <!-- Invisible field so a "required" time slot takes part in the form's normal checks. -->
    <input
      v-if="required"
      class="validator-input"
      tabindex="-1"
      aria-hidden="true"
      :value="time"
      required
      :data-required-message="t('Please pick a time slot.')"
    />
  </div>
</template>

<style scoped>
.time-slot-picker {
  position: relative;
  display: grid;
  gap: var(--space-3);
  transition: opacity 0.2s;
}

.time-slot-picker--loading {
  opacity: 0.55;
  pointer-events: none;
}

.time-slot-picker__group {
  display: grid;
  grid-template-columns: 82px 1fr;
  align-items: center;
  gap: var(--space-3);
}

.time-slot-picker__label {
  font-size: 14px;
  color: var(--color-text-muted);
}

.time-slot-picker__slots {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: var(--space-2);
}

.time-slot-picker__slot {
  display: grid;
  place-content: center;
  min-height: 46px;
  padding: 6px 8px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font-family: inherit;
  font-size: 15px;
  font-variant-numeric: tabular-nums;
  line-height: 1.25;
  cursor: pointer;
  transition: border-color 0.15s;
}

.time-slot-picker__slot--free:hover {
  border-color: var(--color-text);
}

/* The chosen slot is lit from below */
.time-slot-picker__slot--chosen {
  border-color: var(--color-action);
  background: var(--led-strip) 0 100% / 100% 3px no-repeat var(--color-action);
  color: var(--color-on-action);
}

/* Someone else has it */
.time-slot-picker__slot--taken {
  border-color: transparent;
  background: var(--color-surface-alt);
  color: var(--color-text-muted);
  cursor: not-allowed;
}

.time-slot-picker__slot--taken small {
  font-size: 12px;
}

.time-slot-picker__slot--past {
  opacity: 0.4;
  cursor: not-allowed;
}

.time-slot-picker__none {
  margin: 0;
  color: var(--color-accent);
}

@media (max-width: 560px) {
  .time-slot-picker__group {
    grid-template-columns: 1fr;
    gap: 6px;
  }
}
</style>

<script setup>
import { computed } from 'vue'
import { Check, Clock } from 'lucide-vue-next'
import { WORKSHOP_TIME_SLOTS } from '@/modules/workshops/constants/bookings'
import { todayIsoDate, toTimeOfDay } from '@/shared/utils/dates'
import { formatTimeOfDay } from '@/shared/utils/format'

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
      <div class="time-slot-picker__slots" role="radiogroup" :aria-label="`${group.group} times`">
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
          <Check v-if="slot === time" :size="15" />
          <Clock v-else :size="14" />
          {{ formatTimeOfDay(slot) }}
          <small v-if="stateOf(slot) === 'taken'">Booked</small>
        </button>
      </div>
    </div>

    <p v-if="!loading && !freeCount" class="time-slot-picker__none">
      This day is fully booked. Please try another date.
    </p>

    <!-- Invisible field so a "required" time slot takes part in the form's normal checks. -->
    <input
      v-if="required"
      class="validator-input"
      tabindex="-1"
      aria-hidden="true"
      :value="time"
      required
      data-required-message="Please pick a time slot."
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
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.time-slot-picker__slots {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: var(--space-2);
}

.time-slot-picker__slot {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 8px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition:
    border-color 0.15s,
    transform 0.15s,
    box-shadow 0.15s;
}

.time-slot-picker__slot svg {
  color: var(--color-text-muted);
}

.time-slot-picker__slot--free:hover {
  transform: translateY(-2px);
  border-color: var(--color-accent);
  box-shadow: 0 6px 16px color-mix(in srgb, var(--color-accent) 18%, transparent);
}

/* The chosen slot glows in the brand colours. */
.time-slot-picker__slot--chosen {
  border-color: transparent;
  background: var(--gradient-brand);
  color: #fff;
  box-shadow: var(--shadow-glow);
}

.time-slot-picker__slot--chosen svg {
  color: #fff;
}

/* Someone else has it: crossed out, with a small "Booked" label. */
.time-slot-picker__slot--taken {
  border-style: dashed;
  background: var(--color-surface-alt);
  color: var(--color-text-muted);
  text-decoration: line-through;
  cursor: not-allowed;
}

.time-slot-picker__slot--taken small {
  position: absolute;
  top: -8px;
  right: -6px;
  padding: 0 6px;
  border-radius: var(--radius-pill);
  background: var(--color-accent);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  text-decoration: none;
}

.time-slot-picker__slot--past {
  opacity: 0.4;
  cursor: not-allowed;
}

.time-slot-picker__none {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-accent);
}

@media (max-width: 560px) {
  .time-slot-picker__group {
    grid-template-columns: 1fr;
    gap: 6px;
  }
}
</style>

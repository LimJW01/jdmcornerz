<script setup>
import { computed } from 'vue'
import { Check, Clock, X } from 'lucide-vue-next'
import BaseCard from '@/shared/components/BaseCard.vue'

// The card for anything booked for a date and time: workshop bookings, car service appointments
// and rentals. A coloured ticket header with a tear-off date, then a progress tracker
// (e.g. Requested > Confirmed > Done), then the details.
//
//   date      "2026-11-06" or a timestamp
//   time      shown under the title, e.g. "10:00 am" or "3 days"
//   status    { label, tone } for the pill and tracker colour, e.g. BOOKING_STATUS[booking.status]
//   steps     the stages, e.g. ['Requested', 'Confirmed', 'Done'], and `step` the one reached (0, 1, 2)
//   stopped   e.g. 'Cancelled' or 'Declined' instead of the tracker, when it will not go ahead
//   theme     the header colour: 'cool' (blue), 'brand' (red), 'hero' (red to purple)
//
//   default slot  the detail rows: <div class="appointment-row"><Icon /> <span>Car</span> <strong>..</strong></div>
//   #notes        messages between the two sides (use class="appointment-note")
//   #actions      the buttons
const props = defineProps({
  date: { type: String, required: true },
  time: { type: String, default: '' },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  icon: { type: [Object, Function], default: null }, // shown before the subtitle
  status: { type: Object, required: true },
  steps: { type: Array, default: () => ['Requested', 'Confirmed', 'Done'] },
  step: { type: Number, default: 0 },
  stopped: { type: String, default: '' },
  theme: { type: String, default: 'cool', validator: (v) => ['cool', 'brand', 'hero'].includes(v) },
})

const day = computed(() => {
  const date = props.date.length === 10 ? new Date(`${props.date}T00:00:00`) : new Date(props.date)
  return {
    month: date.toLocaleDateString('en-MY', { month: 'short' }).toUpperCase(),
    number: date.getDate(),
    weekday: date.toLocaleDateString('en-MY', { weekday: 'short' }),
  }
})
</script>

<template>
  <BaseCard class="appointment-card" :class="`appointment-card--${status.tone}`">
    <template #media>
      <div class="appointment-card__head" :class="`appointment-card__head--${theme}`">
        <span class="appointment-card__date" aria-hidden="true">
          <small>{{ day.month }}</small>
          <strong>{{ day.number }}</strong>
          <span>{{ day.weekday }}</span>
        </span>
        <span class="appointment-card__heading">
          <h3>{{ title }}</h3>
          <span v-if="subtitle" class="appointment-card__subtitle">
            <component :is="icon" v-if="icon" :size="13" /> {{ subtitle }}
          </span>
          <span class="appointment-card__when">
            <span v-if="time" class="appointment-card__time"><Clock :size="13" /> {{ time }}</span>
            <span class="appointment-card__status">{{ status.label }}</span>
          </span>
        </span>
      </div>
    </template>

    <!-- Where it stands -->
    <p v-if="stopped" class="appointment-card__stopped"><X :size="15" /> {{ stopped }}</p>
    <ol v-else class="appointment-card__steps" :aria-label="`Progress: ${steps[step]}`">
      <li
        v-for="(label, index) in steps"
        :key="label"
        :class="{
          'appointment-card__step--done': index < step,
          'appointment-card__step--now': index === step,
        }"
      >
        <span class="appointment-card__dot">
          <Check v-if="index < step" :size="11" :stroke-width="3" />
        </span>
        {{ label }}
      </li>
    </ol>

    <div class="appointment-card__rows"><slot /></div>
    <slot name="notes" />

    <template v-if="$slots.actions" #footer>
      <slot name="actions" />
    </template>
  </BaseCard>
</template>

<style scoped>
/* ---------- The ticket header ---------- */
.appointment-card__head {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 16px;
  overflow: clip; /* the shine sticks out; clip so it can never scroll */
  color: #fff;
}

.appointment-card__head--cool {
  background: var(--gradient-cool);
}

.appointment-card__head--brand {
  background: var(--gradient-brand);
}

.appointment-card__head--hero {
  background: var(--gradient-hero);
}

.appointment-card__head::after {
  content: '';
  position: absolute;
  top: -60px;
  right: -40px;
  width: 160px;
  height: 160px;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(255 255 255 / 0.2), transparent 70%);
  pointer-events: none;
}

/* A tear-off calendar page */
.appointment-card__date {
  display: grid;
  flex-shrink: 0;
  justify-items: center;
  width: 58px;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: #fff;
  color: var(--color-text);
  box-shadow: 0 6px 16px rgb(0 0 0 / 0.18);
  line-height: 1.05;
}

.appointment-card__date small {
  width: 100%;
  padding: 3px 0;
  background: var(--color-accent);
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-align: center;
}

.appointment-card__date strong {
  padding-top: 4px;
  font-family: var(--font-heading);
  font-size: 24px;
  color: #161b33;
}

.appointment-card__date span {
  padding-bottom: 5px;
  font-size: 11px;
  font-weight: 600;
  color: #5b6178;
}

.appointment-card__heading {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

/* the name may take two lines, so long workshop names are not cut short */
.appointment-card__heading h3 {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  font-size: 16px;
  line-height: 1.25;
  color: #fff;
}

.appointment-card__when {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  margin-top: 2px;
}

.appointment-card__subtitle,
.appointment-card__time {
  display: flex;
  align-items: center;
  gap: 5px;
  overflow: hidden;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.92;
}

.appointment-card__time {
  font-weight: 700;
  opacity: 1;
}

.appointment-card__status {
  flex-shrink: 0;
  padding: 2px 9px;
  border-radius: var(--radius-pill);
  background: rgb(255 255 255 / 0.95);
  color: var(--tone);
  font-size: 12px;
  font-weight: 800;
}

/* The status colour, used by the pill and the tracker. */
.appointment-card {
  --tone: var(--color-text-muted);
}

.appointment-card--warning {
  --tone: var(--color-amber);
}

.appointment-card--success {
  --tone: var(--color-success);
}

.appointment-card--danger {
  --tone: var(--color-accent);
}

/* ---------- Progress tracker ---------- */
.appointment-card__steps {
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  margin: 2px 0 4px;
  padding: 0;
  list-style: none;
}

.appointment-card__steps li {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text-muted);
  text-align: center;
}

/* the line joining one stage to the next */
.appointment-card__steps li + li::before {
  content: '';
  position: absolute;
  top: 8px;
  right: 50%;
  width: 100%;
  height: 2px;
  background: var(--color-border);
}

.appointment-card__steps li.appointment-card__step--done + li::before,
.appointment-card__steps li.appointment-card__step--done::before {
  background: var(--color-success);
}

.appointment-card__dot {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border: 2px solid var(--color-border);
  border-radius: 50%;
  background: var(--color-surface);
  color: #fff;
}

.appointment-card__step--done {
  color: var(--color-success);
}

.appointment-card__step--done .appointment-card__dot {
  border-color: var(--color-success);
  background: var(--color-success);
}

.appointment-card__step--now {
  color: var(--color-text);
}

.appointment-card__step--now .appointment-card__dot {
  border-color: var(--tone);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--tone) 22%, transparent);
}

.appointment-card__stopped {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 8px 12px;
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--tone) 12%, var(--color-surface));
  color: var(--tone);
  font-size: 13px;
  font-weight: 700;
}

/* ---------- Details ---------- */
.appointment-card__rows {
  display: grid;
  gap: 6px;
}

.appointment-card__rows :slotted(.appointment-row) {
  display: grid;
  grid-template-columns: 18px 72px 1fr;
  align-items: start;
  gap: 8px;
  font-size: 14px;
}

.appointment-card__rows :slotted(.appointment-row > svg) {
  margin-top: 2px;
  color: var(--color-accent);
}

.appointment-card__rows :slotted(.appointment-row > span) {
  color: var(--color-text-muted);
}

.appointment-card__rows :slotted(.appointment-row > strong) {
  min-width: 0;
  font-weight: 600;
  overflow-wrap: anywhere;
}

/* A message from one side to the other, as a small speech bubble */
:slotted(.appointment-note) {
  position: relative;
  margin: 4px 0 0;
  padding: 10px 12px;
  border-radius: var(--radius-md) var(--radius-md) var(--radius-md) 4px;
  background: var(--color-surface-alt);
  font-size: 13px;
  color: var(--color-text);
}

:slotted(.appointment-note strong) {
  display: block;
  margin-bottom: 2px;
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}
</style>

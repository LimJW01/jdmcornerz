<script setup>
import { computed } from 'vue'
import { WORKSHOP_TIME_SLOTS } from '@/modules/workshops/constants/bookings'
import { bookedSlotsOn, isAgreed } from '@/modules/workshops/utils/bookedSlots'
import { t, useLanguage } from '@/shared/composables/useLanguage'

// The next seven days of a workshop side by side. Each day has a light for every time slot: dark
// when a job is agreed, amber while someone waits for an answer. v-model holds the chosen day.
//   <WorkshopWeek v-model="day" :days="days" :bookings="bookings" />
const props = defineProps({
  days: { type: Array, required: true }, // ["2026-12-27", ...], today first
  bookings: { type: Array, required: true },
})

const chosenDay = defineModel({ type: String, required: true })

const times = WORKSHOP_TIME_SLOTS.flatMap((group) => group.times)

const { locale } = useLanguage()
const week = computed(() =>
  props.days.map((day, index) => {
    const date = new Date(`${day}T00:00:00`)
    const slots = bookedSlotsOn(props.bookings, day)
    const agreed = slots.filter(({ booking }) => isAgreed(booking)).length
    const waiting = slots.length - agreed
    return {
      day,
      name: index === 0 ? t('Today') : date.toLocaleDateString(locale.value, { weekday: 'short' }),
      number: date.getDate(),
      lights: times.map((time) => {
        const found = slots.filter((slot) => slot.time === time)
        if (found.some(({ booking }) => isAgreed(booking))) return 'agreed'
        return found.length ? 'waiting' : 'free'
      }),
      summary:
        [
          agreed && t('{count} booked', { count: agreed }),
          waiting && t('{count} waiting', { count: waiting }),
        ]
          .filter(Boolean)
          .join(', ') || t('Free'),
    }
  }),
)
</script>

<template>
  <div class="workshop-week" role="group" :aria-label="t('Choose a day')">
    <button
      v-for="item in week"
      :key="item.day"
      type="button"
      class="workshop-week__day"
      :aria-pressed="item.day === chosenDay"
      :aria-label="`${item.name} ${item.number}: ${item.summary}`"
      @click="chosenDay = item.day"
    >
      <span class="workshop-week__name">{{ item.name }}</span>
      <span class="workshop-week__number">{{ item.number }}</span>
      <span class="workshop-week__lights">
        <i v-for="(light, index) in item.lights" :key="index" :class="`is-${light}`" />
      </span>
      <span class="workshop-week__summary">{{ item.summary }}</span>
    </button>
  </div>
</template>

<style scoped>
.workshop-week {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.workshop-week__day {
  position: relative;
  display: grid;
  grid-template-columns: 1fr auto;
  align-content: start;
  align-items: baseline;
  gap: var(--space-2);
  padding: 14px 14px 18px;
  border: 0;
  background: none;
  color: var(--color-text);
  font-family: inherit;
  font-size: 15px;
  text-align: left;
  cursor: pointer;
}

.workshop-week__day + .workshop-week__day {
  border-left: 1px solid var(--color-border);
}

.workshop-week__day:hover,
.workshop-week__day[aria-pressed='true'] {
  background: var(--color-surface-alt);
}

/* the LED strip lies under the chosen day */
.workshop-week__day::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 3px;
  background: var(--led-strip);
  clip-path: inset(0 100% 0 0);
  transition: clip-path 0.25s steps(12);
}

.workshop-week__day[aria-pressed='true']::after {
  clip-path: inset(0);
}

.workshop-week__number {
  font-family: var(--font-display);
  font-size: 22px;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.workshop-week__lights {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(9, minmax(0, 1fr));
  gap: 2px;
}

.workshop-week__lights i {
  height: 10px;
  background: color-mix(in srgb, var(--color-text) 14%, transparent);
}

.workshop-week__lights .is-agreed {
  background: var(--color-text);
}

.workshop-week__lights .is-waiting {
  background: var(--color-waiting);
}

.workshop-week__summary {
  grid-column: 1 / -1;
  color: var(--color-text-muted);
  font-size: 13px;
}

/* On phones the whole week stays in view; the lights say how full a day is. */
@media (max-width: 760px) {
  .workshop-week__day {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    gap: 6px;
    padding: 10px 4px 14px;
    font-size: 13px;
  }

  .workshop-week__number {
    font-size: 17px;
  }

  .workshop-week__lights {
    justify-self: stretch;
    gap: 1px;
  }

  .workshop-week__summary {
    display: none;
  }
}
</style>

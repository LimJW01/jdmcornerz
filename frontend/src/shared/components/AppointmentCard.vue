<script setup>
import { computed } from 'vue'
import { MessageCircle, Phone } from 'lucide-vue-next'
import BaseCard from '@/shared/components/BaseCard.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import { toTelLink, toWhatsAppLink } from '@/shared/utils/phone'
import { t, useLanguage } from '@/shared/composables/useLanguage'

// The card for anything booked for a date and time: workshop bookings and car service
// appointments. The date in big numbers, how far along it is (e.g. Requested > Confirmed > Done) as
// a row of lights, then the details.
//
//   date      "2026-11-06" or a timestamp
//   time      shown next to the status, e.g. "10:00 am" or "3 days"
//   status    { label, tone } for StatusBadge, e.g. BOOKING_STATUS[booking.status]
//   steps     the stages, e.g. ['Requested', 'Confirmed', 'Done'], and `step` the one reached (0, 1, 2)
//   phone     the other side's number, to call or WhatsApp with one tap; `message` starts the chat
//   stopped   e.g. 'Cancelled' or 'Declined' instead of the lights, when it will not go ahead
//
//   default slot  the detail rows: <div class="appointment-row"><span>Car</span> <strong>..</strong></div>
//   #notes        messages between the two sides (use class="appointment-note")
//   #actions      the buttons
const props = defineProps({
  date: { type: String, required: true },
  time: { type: String, default: '' },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  icon: { type: [Object, Function], default: null }, // shown before the subtitle
  phone: { type: String, default: '' },
  message: { type: String, default: '' },
  status: { type: Object, required: true },
  steps: { type: Array, default: () => [t('Requested'), t('Confirmed'), t('Done')] },
  step: { type: Number, default: 0 },
  stopped: { type: String, default: '' },
})

const { locale } = useLanguage()
const day = computed(() => {
  const date = props.date.length === 10 ? new Date(`${props.date}T00:00:00`) : new Date(props.date)
  return {
    number: date.getDate(),
    weekday: date.toLocaleDateString(locale.value, { weekday: 'short' }),
    month: date.toLocaleDateString(locale.value, { month: 'short' }),
  }
})
</script>

<template>
  <BaseCard>
    <header class="appointment-card__head">
      <span class="appointment-card__date">
        <strong>{{ day.number }}</strong>
        <span>{{ day.weekday }}, {{ day.month }}</span>
      </span>
      <span class="appointment-card__when">
        <StatusBadge v-bind="status" />
        <span v-if="time">{{ time }}</span>
      </span>
    </header>

    <!-- Where it stands -->
    <ol
      v-if="!stopped"
      class="appointment-card__steps"
      :aria-label="t('Progress: {step}', { step: steps[step] })"
    >
      <li
        v-for="(label, index) in steps"
        :key="label"
        :class="{ 'is-reached': index <= step, 'is-now': index === step }"
      >
        {{ label }}
      </li>
    </ol>
    <p v-else-if="stopped !== status.label" class="appointment-card__stopped">{{ stopped }}</p>

    <h3 class="appointment-card__title">{{ title }}</h3>
    <p v-if="subtitle" class="appointment-card__subtitle">
      <component :is="icon" v-if="icon" :size="13" /> {{ subtitle }}
    </p>
    <div v-if="phone" class="appointment-card__contact">
      <a :href="toTelLink(phone)" :aria-label="t('Call {title}, {phone}', { title, phone })">
        <Phone :size="15" /> {{ phone }}
      </a>
      <a
        :href="toWhatsAppLink(phone, message)"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="t('WhatsApp {title}', { title })"
      >
        <MessageCircle :size="15" /> WhatsApp
      </a>
    </div>

    <div class="appointment-card__rows"><slot /></div>
    <slot name="notes" />

    <template v-if="$slots.actions" #footer>
      <slot name="actions" />
    </template>
  </BaseCard>
</template>

<style scoped>
.appointment-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.appointment-card__date {
  display: flex;
  align-items: baseline;
  gap: 10px;
  color: var(--color-text-muted);
  font-size: 14px;
  white-space: nowrap;
}

.appointment-card__date strong {
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: 34px;
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.1;
}

.appointment-card__when {
  display: grid;
  justify-items: end;
  gap: 2px;
  padding-top: 4px;
  color: var(--color-text-muted);
  font-size: 13px;
  text-align: right;
}

/* ---------- Progress: a row of lights ---------- */
.appointment-card__steps {
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  gap: 3px;
  margin: var(--space-1) 0 0;
  padding: 0;
  list-style: none;
  font-size: 12px;
  color: var(--color-text-muted);
}

.appointment-card__steps li::before {
  content: '';
  display: block;
  height: 4px;
  margin-bottom: 6px;
  background: var(--color-border);
}

.appointment-card__steps .is-reached::before {
  background: var(--color-text);
}

.appointment-card__steps .is-now {
  color: var(--color-text);
}

.appointment-card__steps .is-now::before {
  background: var(--led-strip);
}

.appointment-card__stopped {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 13px;
}

/* ---------- Who and what ---------- */
.appointment-card__title {
  margin: var(--space-2) 0 0;
  font-size: 18px;
  overflow-wrap: anywhere;
}

.appointment-card__subtitle {
  margin: calc(-1 * var(--space-1)) 0 0;
  color: var(--color-text-muted);
  font-size: 13px;
}

.appointment-card__contact {
  display: flex;
  flex-wrap: wrap;
  gap: 0 var(--space-6);
  font-size: 14px;
}

/* tall enough to tap with a thumb */
.appointment-card__contact a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 0;
  color: var(--color-text);
}

.appointment-card__rows {
  display: grid;
  margin-top: var(--space-1);
}

.appointment-card__rows :slotted(.appointment-row) {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: 8px;
  padding: 8px 0;
  border-top: 1px solid var(--color-border);
  font-size: 14px;
}

.appointment-card__rows :slotted(.appointment-row > span) {
  color: var(--color-text-muted);
}

.appointment-card__rows :slotted(.appointment-row > strong) {
  min-width: 0;
  font-weight: 500;
  overflow-wrap: anywhere;
}

/* A message from one side to the other */
:slotted(.appointment-note) {
  margin: 0;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  background: var(--color-surface-alt);
  font-size: 14px;
  overflow-wrap: anywhere;
}

:slotted(.appointment-note strong) {
  display: block;
  color: var(--color-text-muted);
  font-size: 13px;
  font-weight: 400;
}
</style>

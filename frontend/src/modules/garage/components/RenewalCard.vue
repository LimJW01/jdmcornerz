<script setup>
import { computed, reactive, ref } from 'vue'
import {
  CalendarCheck,
  ExternalLink,
  Info,
  Landmark,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseDatePicker from '@/shared/components/BaseDatePicker.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import { RENEWAL_KINDS, RENEWAL_LENGTHS } from '@/modules/garage/constants/garage'
import { addDays, addMonths, daysUntil, todayIsoDate } from '@/shared/utils/dates'
import { formatDate, formatPrice } from '@/shared/utils/format'
import { getReminderStatus } from '@/modules/garage/utils/reminders'

// Road tax or insurance for one car in My garage: when it expires, how long is left, where to renew,
// an "I've renewed it" form for the new expiry date, and the renewal history.
// It does not save anything itself: it announces "renew" (with the fields) and "remove" (a renewal);
// the page saves, then calls close() on this card.
//   <RenewalCard kind="road_tax" :expiry="car.roadTaxExpiry" :renewals="roadTaxRenewals" ... />
const props = defineProps({
  kind: { type: String, required: true }, // 'road_tax' or 'insurance'
  expiry: { type: String, default: null }, // the car's current expiry date
  renewals: { type: Array, required: true },
  busy: { type: Boolean, default: false },
  busyRenewalId: { type: Number, default: null },
})

const emit = defineEmits(['renew', 'remove'])

const KIND_ICONS = { road_tax: Landmark, insurance: ShieldCheck }

const settings = computed(() => RENEWAL_KINDS[props.kind])
const status = computed(() => getReminderStatus(props.expiry))
const daysLeft = computed(() => (props.expiry ? daysUntil(props.expiry) : null))

// How much of a one-year cover is left, for the bar (full = a year or more).
const yearLeftPercent = computed(() =>
  daysLeft.value === null ? 0 : Math.max(0, Math.min(100, (daysLeft.value / 365) * 100)),
)

const daysLeftText = computed(() => {
  if (daysLeft.value === null) return 'No expiry date yet'
  if (daysLeft.value < 0)
    return `Expired ${-daysLeft.value} ${-daysLeft.value === 1 ? 'day' : 'days'} ago`
  if (daysLeft.value === 0) return 'Expires today'
  return `${daysLeft.value} ${daysLeft.value === 1 ? 'day' : 'days'} left`
})

// ---------- The "I've renewed it" form ----------
const formOpen = ref(false)
const today = todayIsoDate()
const form = reactive({ renewedOn: today, validUntil: '', cost: null, provider: '' })

// A renewal continues from the old expiry date while it is still valid, otherwise from today.
const renewalStart = computed(() =>
  props.expiry && props.expiry >= form.renewedOn ? props.expiry : form.renewedOn,
)

function openForm() {
  form.renewedOn = today
  form.validUntil = addMonths(renewalStart.value, 12)
  form.cost = null
  form.provider = props.renewals[0]?.provider ?? ''
  formOpen.value = true
}

function close() {
  formOpen.value = false
}

function handleSubmit() {
  emit('renew', {
    kind: props.kind,
    renewedOn: form.renewedOn,
    validUntil: form.validUntil,
    cost: form.cost,
    provider: form.provider.trim(),
  })
}

defineExpose({ close })
</script>

<template>
  <article class="renewal-card glass-card" :class="`renewal-card--${status.tone}`">
    <header class="renewal-card__head">
      <span class="renewal-card__icon"><component :is="KIND_ICONS[kind]" :size="20" /></span>
      <h3>{{ settings.label }}</h3>
      <StatusBadge v-bind="status" />
    </header>

    <div class="renewal-card__expiry">
      <span class="renewal-card__expiry-label">{{ expiry ? 'Expires on' : 'Expiry date' }}</span>
      <strong>{{ expiry ? formatDate(expiry) : 'Not set' }}</strong>
      <div
        class="renewal-card__bar"
        role="meter"
        :aria-valuenow="Math.round(yearLeftPercent)"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-label="`${settings.label}: ${daysLeftText}`"
      >
        <div class="renewal-card__fill" :style="{ width: `${yearLeftPercent}%` }" />
      </div>
      <span class="renewal-card__days">{{ daysLeftText }}</span>
    </div>

    <!-- Renew: where to go, then record the new date here -->
    <form v-if="formOpen" class="renewal-card__form form-stack" @submit.prevent="handleSubmit">
      <div class="form-row">
        <label>
          Renewed on
          <BaseDatePicker v-model="form.renewedOn" required :max="today" />
        </label>
        <label>
          New expiry date
          <BaseDatePicker v-model="form.validUntil" required :min="addDays(form.renewedOn, 1)" />
        </label>
      </div>
      <div class="renewal-card__lengths">
        <span class="form-hint">Valid for:</span>
        <button
          v-for="length in RENEWAL_LENGTHS"
          :key="length.months"
          type="button"
          class="choice-chip"
          :class="{
            'choice-chip--on': form.validUntil === addMonths(renewalStart, length.months),
          }"
          @click="form.validUntil = addMonths(renewalStart, length.months)"
        >
          {{ length.label }}
        </button>
      </div>
      <div class="form-row">
        <label>
          Cost (optional)
          <BaseNumberInput v-model="form.cost" :max="100000" prefix="RM" />
        </label>
        <label>
          {{ settings.providerLabel }} (optional)
          <input
            v-model="form.provider"
            type="text"
            maxlength="60"
            :placeholder="settings.providerPlaceholder"
          />
        </label>
      </div>
      <div class="button-row">
        <BaseButton type="submit" :loading="busy"
          ><CalendarCheck :size="16" /> Save renewal</BaseButton
        >
        <BaseButton variant="ghost" @click="close">Cancel</BaseButton>
      </div>
    </form>

    <template v-else>
      <p class="renewal-card__hint"><Info :size="15" /> {{ settings.hint }}</p>
      <div class="button-row">
        <BaseButton @click="openForm">
          <RefreshCw :size="16" /> {{ expiry ? "I've renewed it" : 'Add expiry date' }}
        </BaseButton>
        <BaseButton
          v-for="link in settings.links"
          :key="link.label"
          :href="link.href"
          variant="ghost"
          target="_blank"
          rel="noopener"
        >
          Renew on {{ link.label }} <ExternalLink :size="13" />
        </BaseButton>
      </div>
    </template>

    <!-- History -->
    <details v-if="renewals.length" class="renewal-card__history">
      <summary>Renewal history ({{ renewals.length }})</summary>
      <ol>
        <li v-for="renewal in renewals" :key="renewal.id">
          <div>
            <strong>Valid until {{ formatDate(renewal.validUntil) }}</strong>
            <span class="card-meta">
              Renewed {{ formatDate(renewal.renewedOn) }}
              <template v-if="renewal.provider"> · {{ renewal.provider }}</template>
            </span>
          </div>
          <span v-if="renewal.cost !== null" class="renewal-card__cost">
            {{ formatPrice(renewal.cost) }}
          </span>
          <button
            type="button"
            class="renewal-card__remove"
            :disabled="busyRenewalId === renewal.id"
            :aria-label="`Remove the renewal valid until ${formatDate(renewal.validUntil)}`"
            @click="emit('remove', renewal)"
          >
            <Trash2 :size="15" />
          </button>
        </li>
      </ol>
    </details>
  </article>
</template>

<style scoped>
/* The colour of the card follows the status: green, yellow (due soon), red (expired), grey (not set) */
.renewal-card {
  --tone: var(--color-text-muted);
  --tone-soft: var(--color-surface-alt);
  display: grid;
  gap: var(--space-4);
  padding: 20px;
  border-top: 4px solid var(--tone);
}

.renewal-card--success {
  --tone: var(--color-success);
  --tone-soft: var(--color-success-soft);
}

.renewal-card--warning {
  --tone: var(--color-amber);
  --tone-soft: var(--color-amber-soft);
}

.renewal-card--danger {
  --tone: var(--color-accent);
  --tone-soft: var(--color-accent-soft);
}

.renewal-card__head {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.renewal-card__head h3 {
  flex: 1;
  margin: 0;
  font-size: 18px;
}

.renewal-card__icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  background: var(--tone-soft);
  color: var(--tone);
}

.renewal-card__expiry {
  display: grid;
  gap: 6px;
}

.renewal-card__expiry-label {
  font-size: 13px;
  color: var(--color-text-muted);
}

.renewal-card__expiry strong {
  font-family: var(--font-heading);
  font-size: 22px;
  color: var(--color-text);
}

.renewal-card__bar {
  height: 8px;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--color-surface-alt);
}

.renewal-card__fill {
  height: 100%;
  border-radius: inherit;
  background: var(--tone);
  transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.renewal-card__days {
  font-size: 13px;
  font-weight: 700;
  color: var(--tone);
}

.renewal-card__hint {
  display: flex;
  gap: 8px;
  margin: 0;
  font-size: 13px;
  color: var(--color-text-muted);
}

.renewal-card__hint svg {
  flex-shrink: 0;
  margin-top: 2px;
}

.renewal-card__form {
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--color-surface-alt) 45%, var(--color-surface));
}

.renewal-card__lengths {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

/* ---------- History ---------- */
.renewal-card__history summary {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-muted);
}

.renewal-card__history ol {
  display: grid;
  gap: 2px;
  margin: var(--space-2) 0 0;
  padding: 0;
  list-style: none;
}

.renewal-card__history li {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 10px 0;
  border-bottom: 1px solid var(--color-border);
}

.renewal-card__history li:last-child {
  border-bottom: 0;
}

.renewal-card__history li > div {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
  font-size: 14px;
}

.renewal-card__cost {
  font-weight: 700;
  white-space: nowrap;
}

.renewal-card__remove {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
}

.renewal-card__remove:hover {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

@media (prefers-reduced-motion: reduce) {
  .renewal-card__fill {
    transition: none;
  }
}
</style>

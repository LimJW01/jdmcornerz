<script setup>
import { computed, reactive, ref } from 'vue'
import { CalendarCheck, ExternalLink, RefreshCw, Trash2 } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseDatePicker from '@/shared/components/BaseDatePicker.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import { RENEWAL_KINDS, RENEWAL_LENGTHS } from '@/modules/garage/constants/garage'
import { addDays, addMonths, daysUntil, todayIsoDate } from '@/shared/utils/dates'
import { formatDate, formatPrice } from '@/shared/utils/format'
import { getReminderStatus } from '@/modules/garage/utils/reminders'
import { t } from '@/shared/composables/useLanguage'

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

const settings = computed(() => RENEWAL_KINDS[props.kind])
const status = computed(() => getReminderStatus(props.expiry))
const daysLeft = computed(() => (props.expiry ? daysUntil(props.expiry) : null))

// How much of a one-year cover is left, for the lights (all on = a year or more).
const yearLeftPercent = computed(() =>
  daysLeft.value === null ? 0 : Math.max(0, Math.min(100, (daysLeft.value / 365) * 100)),
)
const isExpired = computed(() => daysLeft.value < 0)

const daysLeftText = computed(() => {
  if (daysLeft.value === null) return t('No expiry date yet')
  if (daysLeft.value < 0) {
    const days = -daysLeft.value
    return t(days === 1 ? 'Expired {days} day ago' : 'Expired {days} days ago', { days })
  }
  if (daysLeft.value === 0) return t('Expires today')
  return t(daysLeft.value === 1 ? '{days} day left' : '{days} days left', { days: daysLeft.value })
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
  <article class="renewal-card surface-card" :class="`renewal-card--${status.tone}`">
    <h3>{{ settings.label }}</h3>

    <div class="renewal-card__expiry">
      <strong>{{ daysLeftText }}</strong>
      <div
        class="renewal-card__bar"
        role="meter"
        :aria-valuenow="Math.round(yearLeftPercent)"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-label="`${settings.label}: ${daysLeftText}`"
      >
        <div
          class="renewal-card__fill"
          :style="{ width: isExpired ? '100%' : `${yearLeftPercent}%` }"
        />
      </div>
      <span v-if="expiry">{{
        t(isExpired ? 'Expired on {date}' : 'Expires on {date}', { date: formatDate(expiry) })
      }}</span>
    </div>

    <!-- Renew: where to go, then record the new date here -->
    <form v-if="formOpen" class="renewal-card__form form-stack" @submit.prevent="handleSubmit">
      <div class="form-row">
        <label>
          {{ t('Renewed on') }}
          <BaseDatePicker v-model="form.renewedOn" required :max="today" />
        </label>
        <label>
          {{ t('New expiry date') }}
          <BaseDatePicker v-model="form.validUntil" required :min="addDays(form.renewedOn, 1)" />
        </label>
      </div>
      <div class="renewal-card__lengths">
        <span class="form-hint">{{ t('Valid for:') }}</span>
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
          {{ t('Cost (optional)') }}
          <BaseNumberInput v-model="form.cost" :max="100000" prefix="RM" />
        </label>
        <label>
          {{ t('{providerLabel} (optional)', { providerLabel: settings.providerLabel }) }}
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
          ><CalendarCheck :size="16" /> {{ t('Save renewal') }}</BaseButton
        >
        <BaseButton variant="ghost" @click="close">{{ t('Cancel') }}</BaseButton>
      </div>
    </form>

    <template v-else>
      <p class="form-hint">{{ settings.hint }}</p>
      <div class="button-row">
        <BaseButton @click="openForm">
          <RefreshCw :size="16" /> {{ expiry ? t("I've renewed it") : t('Add expiry date') }}
        </BaseButton>
        <BaseButton
          v-for="link in settings.links"
          :key="link.label"
          :href="link.href"
          variant="ghost"
          target="_blank"
          rel="noopener"
        >
          {{ t('Renew on {label}', { label: link.label }) }} <ExternalLink :size="13" />
        </BaseButton>
      </div>
    </template>

    <!-- History -->
    <details v-if="renewals.length" class="renewal-card__history">
      <summary>{{ t('Renewal history ({count})', { count: renewals.length }) }}</summary>
      <ol>
        <li v-for="renewal in renewals" :key="renewal.id">
          <div>
            <strong>{{ t('Valid until {date}', { date: formatDate(renewal.validUntil) }) }}</strong>
            <span class="card-meta">
              {{ t('Renewed {date}', { date: formatDate(renewal.renewedOn) }) }}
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
            :aria-label="
              t('Remove the renewal valid until {date}', { date: formatDate(renewal.validUntil) })
            "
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
/* The lights follow the status: green, yellow (due soon), or all of them red (expired) */
.renewal-card {
  --tone: var(--color-led);

  display: grid;
  gap: var(--space-4);
}

.renewal-card--success {
  --tone: var(--color-success);
}

.renewal-card--warning {
  --tone: var(--color-amber);
}

.renewal-card h3 {
  margin: 0;
  font-size: 18px;
}

.renewal-card__expiry {
  display: grid;
  gap: 10px;
  color: var(--color-text-muted);
}

.renewal-card__expiry strong {
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(20px, 2.4vw, 28px);
  font-weight: 400;
  letter-spacing: -0.03em;
}

/* a fuel gauge of twelve lights, one for each month left */
.renewal-card__bar {
  height: 8px;
  background: var(--color-border);
  mask: repeating-linear-gradient(
    90deg,
    #000 0 calc(100% / 12 - 3px),
    transparent 0 calc(100% / 12)
  );
}

.renewal-card__fill {
  height: 100%;
  background: var(--tone);
  transition: width 0.5s steps(12);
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
  font-weight: 600;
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
</style>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { ArrowRight, BadgePercent, CalendarClock, CircleAlert, Info, Send } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseDatePicker from '@/shared/components/BaseDatePicker.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import BasePhoneInput from '@/shared/components/BasePhoneInput.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import BaseTimePicker from '@/shared/components/BaseTimePicker.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import {
  DEFAULT_PICKUP_TIME,
  MAX_OFFER_DISCOUNT,
  MAX_RENTAL_DAYS,
  OFFER_DISCOUNTS,
  RENTAL_DURATIONS,
} from '@/modules/rentals/constants/rentals'
import { addDays, chargedDays, combineDateAndTime, todayIsoDate } from '@/shared/utils/dates'
import { formatDayAndTime, formatPrice } from '@/shared/utils/format'

// The "Book this car" panel on a rental car's page: pick-up and return times, a live price, and
// an optional offer below the listed price. It does not save anything itself: it announces
// "submit" with the request, and the page does the saving.
const props = defineProps({
  car: { type: Object, required: true },
  bookedTimes: { type: Array, default: () => [] }, // [{ pickupAt, returnAt }] already taken
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const { displayName, phone } = useAuth()
const today = todayIsoDate()
const shortestDays = computed(() => Math.max(1, props.car.minDays))

// ---------- When ----------
const when = reactive({
  pickupDate: addDays(today, 1),
  pickupTime: DEFAULT_PICKUP_TIME,
  returnDate: addDays(today, 1 + Math.max(1, props.car.minDays)),
  returnTime: DEFAULT_PICKUP_TIME,
})

// Moving the pick-up past the return moves the return along, keeping the shortest rental.
watch(
  () => when.pickupDate,
  (pickupDate) => {
    if (when.returnDate <= pickupDate) {
      when.returnDate = addDays(pickupDate, shortestDays.value)
    }
  },
)

function chooseDuration(days) {
  when.returnDate = addDays(when.pickupDate, days)
  when.returnTime = when.pickupTime
}

const pickup = computed(() => combineDateAndTime(when.pickupDate, when.pickupTime))
const dropoff = computed(() => combineDateAndTime(when.returnDate, when.returnTime))
const days = computed(() => chargedDays(pickup.value, dropoff.value))
const listedTotal = computed(() => Math.max(days.value, 0) * props.car.dailyRate)

const clash = computed(() =>
  props.bookedTimes.find(
    (booked) =>
      new Date(booked.pickupAt) < dropoff.value && new Date(booked.returnAt) > pickup.value,
  ),
)

// What stops the request, in plain words (the database checks the same).
const problem = computed(() => {
  if (pickup.value <= new Date()) return 'Choose a pick-up time in the future.'
  if (dropoff.value <= pickup.value) return 'The return must be after the pick-up.'
  if (days.value < shortestDays.value)
    return `This car is rented for at least ${shortestDays.value} days.`
  if (days.value > MAX_RENTAL_DAYS) return `A rental can be up to ${MAX_RENTAL_DAYS} days.`
  if (clash.value) {
    return `Already booked from ${formatDayAndTime(clash.value.pickupAt)} to ${formatDayAndTime(clash.value.returnAt)}. Please choose other times.`
  }
  return ''
})

// ---------- Offer ----------
const makingOffer = ref(false)
const offerTotal = ref(null)
const lowestOffer = computed(() => Math.ceil(listedTotal.value * (1 - MAX_OFFER_DISCOUNT)))

function offerWithDiscount(percent) {
  return Math.round(listedTotal.value * (1 - percent / 100))
}

function toggleOffer() {
  makingOffer.value = !makingOffer.value
  if (makingOffer.value) offerTotal.value = offerWithDiscount(OFFER_DISCOUNTS[0])
}

// A new length changes the listed price, so the offer keeps the same discount.
watch(listedTotal, (total, previous) => {
  if (makingOffer.value && previous && offerTotal.value) {
    offerTotal.value = Math.round((offerTotal.value / previous) * total)
  }
})

const offerProblem = computed(() => {
  if (!makingOffer.value) return ''
  if (!offerTotal.value) return 'Type the price you would like to pay.'
  if (offerTotal.value >= listedTotal.value) return 'An offer must be below the listed price.'
  if (offerTotal.value < lowestOffer.value)
    return `The lowest offer for these dates is ${formatPrice(lowestOffer.value)}.`
  return ''
})

const saving = computed(() => (makingOffer.value ? listedTotal.value - (offerTotal.value ?? 0) : 0))
const savingPercent = computed(() => Math.round((saving.value / listedTotal.value) * 100))
const price = computed(() => (makingOffer.value ? offerTotal.value : listedTotal.value))

// ---------- Who ----------
const contact = reactive({ renterName: displayName.value, contactPhone: phone.value, note: '' })

const submitLabel = computed(() =>
  makingOffer.value
    ? `Send offer · ${formatPrice(offerTotal.value ?? 0)}`
    : `Request booking · ${formatPrice(listedTotal.value)}`,
)

function handleSubmit() {
  if (problem.value || offerProblem.value) return
  emit('submit', {
    pickupAt: pickup.value.toISOString(),
    returnAt: dropoff.value.toISOString(),
    offerTotal: makingOffer.value ? offerTotal.value : null,
    renterName: contact.renterName.trim(),
    contactPhone: contact.contactPhone.trim(),
    renterNote: contact.note.trim(),
  })
}
</script>

<template>
  <form class="rental-booking glass-card" @submit.prevent="handleSubmit">
    <header class="rental-booking__head">
      <h2><CalendarClock :size="19" /> Book this car</h2>
      <span class="rental-booking__rate">
        {{ formatPrice(car.dailyRate) }}<small> / day</small>
      </span>
    </header>

    <!-- When -->
    <div class="rental-booking__times">
      <fieldset>
        <legend>Pick-up</legend>
        <BaseDatePicker v-model="when.pickupDate" required :min="today" />
        <BaseTimePicker v-model="when.pickupTime" required />
      </fieldset>
      <fieldset>
        <legend>Return</legend>
        <BaseDatePicker v-model="when.returnDate" required :min="when.pickupDate" />
        <BaseTimePicker v-model="when.returnTime" required />
      </fieldset>
    </div>

    <div class="rental-booking__chips">
      <button
        v-for="duration in RENTAL_DURATIONS"
        :key="duration.days"
        type="button"
        class="choice-chip"
        :class="{
          'choice-chip--on': days === duration.days && when.returnTime === when.pickupTime,
        }"
        :disabled="duration.days < shortestDays"
        @click="chooseDuration(duration.days)"
      >
        {{ duration.label }}
      </button>
    </div>

    <p v-if="problem" class="rental-booking__problem" role="alert">
      <CircleAlert :size="16" /> {{ problem }}
    </p>

    <!-- Trip and price -->
    <div v-else class="rental-booking__summary">
      <div class="rental-booking__trip">
        <span>
          <small>Pick-up</small>
          <strong>{{ formatDayAndTime(pickup) }}</strong>
        </span>
        <ArrowRight :size="18" />
        <span>
          <small>Return</small>
          <strong>{{ formatDayAndTime(dropoff) }}</strong>
        </span>
      </div>
      <dl class="rental-booking__lines">
        <dt>{{ formatPrice(car.dailyRate) }} × {{ days }} {{ days === 1 ? 'day' : 'days' }}</dt>
        <dd :class="{ 'rental-booking__struck': makingOffer && !offerProblem }">
          {{ formatPrice(listedTotal) }}
        </dd>
        <template v-if="makingOffer && !offerProblem">
          <dt>Your offer</dt>
          <dd class="rental-booking__offer-line">{{ formatPrice(offerTotal) }}</dd>
        </template>
        <template v-if="car.deposit">
          <dt>Deposit, refunded on return</dt>
          <dd>{{ formatPrice(car.deposit) }}</dd>
        </template>
        <dt class="rental-booking__total">Rental total</dt>
        <dd class="rental-booking__total">{{ formatPrice(price ?? 0) }}</dd>
      </dl>
    </div>

    <!-- Offer -->
    <button
      type="button"
      class="rental-booking__offer-switch"
      role="switch"
      :aria-checked="makingOffer"
      :disabled="!!problem"
      @click="toggleOffer"
    >
      <span class="rental-booking__switch" aria-hidden="true"><span /></span>
      <span>
        <strong><BadgePercent :size="16" /> Make an offer</strong>
        <small>Suggest your own price. The owner accepts or declines.</small>
      </span>
    </button>

    <div v-if="makingOffer && !problem" class="rental-booking__offer">
      <div class="rental-booking__chips">
        <button
          v-for="percent in OFFER_DISCOUNTS"
          :key="percent"
          type="button"
          class="choice-chip"
          :class="{ 'choice-chip--on': offerTotal === offerWithDiscount(percent) }"
          @click="offerTotal = offerWithDiscount(percent)"
        >
          −{{ percent }}%
        </button>
      </div>
      <input
        v-model.number="offerTotal"
        type="range"
        class="rental-booking__slider"
        :min="lowestOffer"
        :max="listedTotal - 1"
        step="1"
        aria-label="Your offer"
      />
      <label>
        Your offer for the whole rental
        <BaseNumberInput v-model="offerTotal" prefix="RM" :min="lowestOffer" />
      </label>
      <p v-if="offerProblem" class="rental-booking__problem">
        <CircleAlert :size="16" /> {{ offerProblem }}
      </p>
      <p v-else class="rental-booking__saving">
        You save {{ formatPrice(saving) }} ({{ savingPercent }}%)
      </p>
    </div>

    <!-- Who -->
    <div class="form-row">
      <label>
        Your name
        <input v-model="contact.renterName" type="text" required maxlength="60" />
      </label>
      <label>
        Phone number
        <BasePhoneInput v-model="contact.contactPhone" required />
      </label>
    </div>
    <label>
      Message to the owner (optional)
      <BaseTextarea
        v-model="contact.note"
        :rows="2"
        :maxlength="500"
        placeholder="e.g. Driving to Genting with a friend, licence for 6 years"
      />
    </label>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <BaseButton type="submit" :loading="busy" :disabled="!!problem || !!offerProblem">
      <Send :size="16" /> {{ submitLabel }}
    </BaseButton>
    <p class="rental-booking__footnote">
      <Info :size="14" /> Nothing is charged now. You pay the owner at pick-up, once they accept.
    </p>
  </form>
</template>

<style scoped>
.rental-booking {
  display: grid;
  gap: var(--space-4);
  padding: 20px;
}

.rental-booking__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.rental-booking__head h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 18px;
}

.rental-booking__head h2 svg {
  color: var(--color-accent);
}

.rental-booking__rate {
  font-family: var(--font-heading);
  font-size: 20px;
  font-weight: 800;
}

.rental-booking__rate small {
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-muted);
}

/* ---------- Times ---------- */
/* Pick-up on one row and return below it, each with its date and time side by side. */
.rental-booking__times {
  display: grid;
  gap: var(--space-3);
}

.rental-booking__times fieldset {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  border: 0;
}

.rental-booking__times legend {
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-muted);
}

.rental-booking__chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.rental-booking__chips .choice-chip:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.rental-booking__problem {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  background: var(--color-accent-soft);
  color: var(--color-accent);
  font-size: 14px;
  font-weight: 600;
}

.rental-booking__problem svg {
  flex-shrink: 0;
  margin-top: 2px;
}

/* ---------- Summary ---------- */
.rental-booking__summary {
  display: grid;
  gap: var(--space-3);
  padding: 14px 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--color-surface-alt) 50%, var(--color-surface));
}

.rental-booking__trip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.rental-booking__trip > svg {
  flex-shrink: 0;
  color: var(--color-text-muted);
}

.rental-booking__trip span {
  display: grid;
  gap: 2px;
}

.rental-booking__trip small {
  font-size: 12px;
  color: var(--color-text-muted);
}

.rental-booking__trip strong {
  font-size: 14px;
}

.rental-booking__lines {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 6px var(--space-3);
  margin: 0;
  padding-top: var(--space-3);
  border-top: 1px dashed var(--color-border);
  font-size: 14px;
}

.rental-booking__lines dt {
  color: var(--color-text-muted);
}

.rental-booking__lines dd {
  margin: 0;
  font-weight: 600;
  text-align: right;
}

.rental-booking__struck {
  color: var(--color-text-muted);
  text-decoration: line-through;
}

.rental-booking__offer-line {
  color: var(--color-success);
}

.rental-booking__lines .rental-booking__total {
  padding-top: 6px;
  border-top: 1px solid var(--color-border);
  color: var(--color-text);
  font-size: 16px;
  font-weight: 800;
}

/* ---------- Offer ---------- */
.rental-booking__offer-switch {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 12px 14px;
  border: 1px dashed color-mix(in srgb, var(--color-purple) 45%, var(--color-border));
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--color-purple) 6%, var(--color-surface));
  color: var(--color-text);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
}

.rental-booking__offer-switch:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.rental-booking__offer-switch strong {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.rental-booking__offer-switch strong svg {
  color: var(--color-purple);
}

.rental-booking__offer-switch small {
  font-size: 13px;
  color: var(--color-text-muted);
}

.rental-booking__switch {
  position: relative;
  flex-shrink: 0;
  width: 40px;
  height: 22px;
  border-radius: var(--radius-pill);
  background: var(--color-border);
  transition: background 0.2s;
}

.rental-booking__switch span {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.25);
  transition: transform 0.2s;
}

[aria-checked='true'] .rental-booking__switch {
  background: var(--color-purple);
}

[aria-checked='true'] .rental-booking__switch span {
  transform: translateX(18px);
}

.rental-booking__offer {
  display: grid;
  gap: var(--space-3);
  padding: 14px 16px;
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--color-purple) 6%, var(--color-surface));
}

.rental-booking__slider {
  width: 100%;
  accent-color: var(--color-purple);
  cursor: pointer;
}

.rental-booking__saving {
  margin: 0;
  color: var(--color-success);
  font-size: 14px;
  font-weight: 700;
}

.rental-booking__footnote {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 13px;
  color: var(--color-text-muted);
}

@media (prefers-reduced-motion: reduce) {
  .rental-booking__switch,
  .rental-booking__switch span {
    transition: none;
  }
}
</style>

<script setup>
import { computed, reactive, ref } from 'vue'
import { CircleAlert, Crosshair, ExternalLink, Info } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseDatePicker from '@/shared/components/BaseDatePicker.vue'
import BasePhoneInput from '@/shared/components/BasePhoneInput.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import BaseSwitch from '@/shared/components/BaseSwitch.vue'
import BaseTimePicker from '@/shared/components/BaseTimePicker.vue'
import FormProgress from '@/shared/components/FormProgress.vue'
import FormSection from '@/shared/components/FormSection.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useGarage } from '@/modules/garage/composables/useGarage'
import {
  DEFAULT_APPOINTMENT_TIME,
  paymentMethodsFor,
} from '@/modules/carServices/constants/carServices'
import {
  addDays,
  combineDateAndTime,
  toIsoDate,
  todayIsoDate,
  toTimeOfDay,
} from '@/shared/utils/dates'
import { formatDayAndTime, formatPrice } from '@/shared/utils/format'
import { toMapsLink } from '@/shared/utils/links'

// Booking an appointment with a service vendor. For a tow it also asks where the car is (with a
// "use my current location" button), offers "as soon as possible", and lets the member claim it
// from their insurance. It does not save anything itself: it announces "submit" with the
// appointment, and the page does the saving.
const props = defineProps({
  vendor: { type: Object, required: true },
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const { displayName, phone } = useAuth()
const { cars } = useGarage()
const today = todayIsoDate()

const isTowing = computed(() => props.vendor.category === 'towing')
const asksLocation = computed(() => isTowing.value || props.vendor.comesToYou)
const paymentMethods = computed(() => paymentMethodsFor(props.vendor.category))

const form = reactive({
  carName: '',
  plateNumber: '',
  location: '',
  asap: isTowing.value,
  date: addDays(today, 1),
  time: DEFAULT_APPOINTMENT_TIME,
  paymentMethod: paymentMethods.value[0].value,
  insurer: '',
  customerName: displayName.value,
  contactPhone: phone.value,
  note: '',
})

// ---------- Where ----------
const locating = ref(false)
const locationError = ref('')

// Asks the browser for the phone's GPS position (the visitor is asked for permission first).
function useCurrentLocation() {
  if (!navigator.geolocation) {
    locationError.value = 'This browser cannot share a location. Please type the address.'
    return
  }
  locating.value = true
  locationError.value = ''
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      form.location = `GPS ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`
      locating.value = false
    },
    () => {
      locationError.value = 'Could not get your location. Please type the address or a landmark.'
      locating.value = false
    },
    { enableHighAccuracy: true, timeout: 10000 },
  )
}

const mapsLink = computed(() =>
  form.location.trim().length > 2 ? toMapsLink(form.location.replace(/^GPS /, '')) : '',
)

// ---------- When ----------
// "As soon as possible" books the tow for right now.
const appointmentAt = computed(() =>
  form.asap ? new Date() : combineDateAndTime(form.date, form.time),
)
const timeProblem = computed(() => {
  if (form.asap) return ''
  const earliest = isTowing.value ? Date.now() - 10 * 60 * 1000 : Date.now() + 60 * 60 * 1000
  if (appointmentAt.value >= new Date(earliest)) return ''
  return isTowing.value
    ? 'Please choose a time from now on, or "As soon as possible".'
    : 'Please choose a time at least one hour from now.'
})

function toggleAsap() {
  form.asap = !form.asap
  if (!form.asap) {
    // Start from half an hour from now, so the pickers show something sensible.
    const soon = new Date(Date.now() + 30 * 60 * 1000)
    form.date = toIsoDate(soon)
    form.time = toTimeOfDay(soon)
  }
}

function handleSubmit() {
  if (timeProblem.value) return
  const claim = form.paymentMethod === 'insurance_claim'
  emit('submit', {
    carName: form.carName.trim(),
    plateNumber: form.plateNumber.trim().toUpperCase(),
    location: asksLocation.value ? form.location.trim() : '',
    appointmentAt: appointmentAt.value.toISOString(),
    paymentMethod: form.paymentMethod,
    insurer: claim ? form.insurer.trim() : '',
    customerName: form.customerName.trim(),
    contactPhone: form.contactPhone.trim(),
    note: form.note.trim(),
  })
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <FormProgress noun="appointment" />

    <FormSection :step="1" title="Your car" hint="Which car the service is for">
      <div class="form-row">
        <label>
          Car
          <input
            v-model="form.carName"
            type="text"
            required
            maxlength="100"
            placeholder="e.g. Honda Civic EK9"
          />
        </label>
        <label>
          Number plate
          <input
            v-model="form.plateNumber"
            type="text"
            required
            minlength="2"
            maxlength="12"
            placeholder="e.g. WXY 1234"
            class="service-form__plate"
          />
        </label>
      </div>
      <!-- one tap fills in a car from My garage -->
      <div v-if="cars.length" class="service-form__garage">
        <span class="form-hint">From your garage:</span>
        <button
          v-for="car in cars"
          :key="car.id"
          type="button"
          class="choice-chip"
          :class="{ 'choice-chip--on': form.carName === car.name }"
          :aria-pressed="form.carName === car.name"
          @click="form.carName = car.name"
        >
          {{ car.name }}
        </button>
      </div>
    </FormSection>

    <FormSection
      :step="2"
      :title="asksLocation ? 'Where and when' : 'When'"
      :hint="
        isTowing
          ? 'Where the car is, so the tow truck can find it'
          : vendor.comesToYou
            ? 'Where and when they should come to you'
            : 'When you will come in'
      "
    >
      <template v-if="asksLocation">
        <label>
          {{ isTowing ? 'Where is the car?' : 'Your address' }}
          <input
            v-model="form.location"
            type="text"
            required
            minlength="3"
            maxlength="200"
            :placeholder="
              isTowing ? 'e.g. NKVE KM 23 towards Bukit Raja, after the Petronas' : 'Address'
            "
          />
        </label>
        <div class="service-form__where">
          <BaseButton variant="ghost" :loading="locating" @click="useCurrentLocation">
            <Crosshair :size="16" />
            {{ locating ? 'Finding you...' : 'Use my current location' }}
          </BaseButton>
          <a v-if="mapsLink" :href="mapsLink" target="_blank" rel="noopener">
            Check on Google Maps <ExternalLink :size="13" />
          </a>
        </div>
        <p v-if="locationError" class="form-message form-message--error">
          <CircleAlert :size="16" /> {{ locationError }}
        </p>
      </template>

      <BaseSwitch
        v-if="isTowing"
        :model-value="form.asap"
        label="As soon as possible"
        hint="The tow company calls you back right away with the arrival time."
        @update:model-value="toggleAsap"
      />

      <div v-if="!form.asap" class="form-row">
        <label>
          Date
          <BaseDatePicker v-model="form.date" required :min="today" />
        </label>
        <label>
          Time
          <BaseTimePicker v-model="form.time" required />
        </label>
      </div>
      <p v-if="timeProblem" class="form-message form-message--error" role="alert">
        <CircleAlert :size="16" /> {{ timeProblem }}
      </p>
      <p v-else-if="!form.asap" class="form-hint">
        Booked for {{ formatDayAndTime(appointmentAt) }}.
      </p>
    </FormSection>

    <FormSection :step="3" title="Payment and contact" hint="How you pay and how they reach you">
      <div class="service-form__payments" role="radiogroup" aria-label="Payment">
        <label
          v-for="method in paymentMethods"
          :key="method.value"
          class="choice-card"
          :class="{ 'choice-card--on': form.paymentMethod === method.value }"
        >
          <input
            v-model="form.paymentMethod"
            type="radio"
            name="payment"
            :value="method.value"
            :disabled="method.disabled"
          />
          <span>
            <strong>{{ method.label }}</strong>
            <small>{{ method.hint }}</small>
          </span>
        </label>
      </div>
      <label v-if="form.paymentMethod === 'insurance_claim'">
        Your insurer
        <input
          v-model="form.insurer"
          type="text"
          required
          minlength="2"
          maxlength="60"
          placeholder="e.g. Allianz, Etiqa, Takaful Malaysia"
        />
      </label>
      <p v-if="form.paymentMethod === 'insurance_claim'" class="form-hint">
        Have your policy number ready. If the tow goes further than your policy covers, the extra
        distance is paid to the driver.
      </p>
      <p v-else class="form-hint">
        <template v-if="vendor.priceFrom">
          From <strong>{{ formatPrice(vendor.priceFrom) }}</strong> {{ vendor.priceUnit }}.
        </template>
        The vendor confirms the final price before any work starts.
      </p>

      <div class="form-row">
        <label>
          Your name
          <input v-model="form.customerName" type="text" required maxlength="60" />
        </label>
        <label>
          Phone number
          <BasePhoneInput v-model="form.contactPhone" required />
        </label>
      </div>
      <label>
        Anything they should know? (optional)
        <BaseTextarea
          v-model="form.note"
          :rows="3"
          :maxlength="500"
          :placeholder="
            isTowing
              ? 'e.g. Tow to Rotary Garage KL. The car is lowered, a flatbed please.'
              : 'e.g. Road tax expires on 30 Nov. Car has a turbo kit declared on the grant.'
          "
        />
      </label>
    </FormSection>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <BaseButton type="submit" :loading="busy" :disabled="!!timeProblem">
      {{ isTowing && form.asap ? 'Request a tow now' : 'Book appointment' }}
    </BaseButton>
    <p class="form-hint">
      <Info :size="14" /> Nothing is charged now. The vendor confirms, and you get a notification.
    </p>
  </form>
</template>

<style scoped>
.service-form__where {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  font-size: 14px;
}

.service-form__plate:not(:placeholder-shown) {
  text-transform: uppercase;
}

.service-form__garage {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

/* Online payment is shown but not available yet. */
.service-form__payments {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-2);
}

.service-form__payments input {
  accent-color: var(--color-text);
}
</style>

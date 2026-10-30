<script setup>
import { ref, watch } from 'vue'
import { CalendarClock, CarFront, UserRound } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import BaseDatePicker from '@/shared/components/BaseDatePicker.vue'
import BasePhoneInput from '@/shared/components/BasePhoneInput.vue'
import FormProgress from '@/shared/components/FormProgress.vue'
import FormSection from '@/shared/components/FormSection.vue'
import TimeSlotPicker from '@/modules/workshops/components/TimeSlotPicker.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useGarage } from '@/modules/garage/composables/useGarage'
import { showToast } from '@/shared/composables/useToast'
import { createBooking, fetchWorkshopTakenTimes } from '@backend/workshops/bookingService'
import { reportError } from '@backend/shared/errorReportService'
import { addDays, todayIsoDate } from '@/shared/utils/dates'

const props = defineProps({
  workshop: { type: Object, required: true },
})

const router = useRouter()
const { displayName, phone } = useAuth()
const { cars } = useGarage() // the owner's saved cars, offered as one-tap choices

const today = todayIsoDate()

const carName = ref('')
const problem = ref('')
const preferredDate = ref(addDays(today, 1))
const preferredTime = ref('')

// The slots already taken on the chosen day, loaded whenever the day changes.
const takenTimes = ref([])
const loadingTimes = ref(false)

watch(
  preferredDate,
  async (day) => {
    if (!day) return
    loadingTimes.value = true
    try {
      takenTimes.value = await fetchWorkshopTakenTimes(props.workshop.id, day)
      if (takenTimes.value.includes(preferredTime.value)) preferredTime.value = ''
    } catch (err) {
      reportError(err, 'BookingForm: load taken times')
      takenTimes.value = []
    } finally {
      loadingTimes.value = false
    }
  },
  { immediate: true },
)

// The database explains its refusals in plain words (e.g. "just taken"), with code P0001.
const READABLE_ERROR_CODE = 'P0001'
const customerName = ref(displayName.value)
const contactPhone = ref(phone.value) // your saved number, see Account settings

const submitting = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''

  if (preferredDate.value < today) {
    errorMessage.value = 'Please choose today or a later date.'
    return
  }

  submitting.value = true
  try {
    await createBooking({
      workshopId: props.workshop.id,
      customerName: customerName.value.trim(),
      contactPhone: contactPhone.value.trim(),
      carName: carName.value.trim(),
      problem: problem.value.trim(),
      preferredDate: preferredDate.value,
      preferredTime: preferredTime.value,
    })
    showToast('Request sent. The workshop will confirm or suggest another time.')
    router.push({ name: 'my-bookings' })
  } catch (err) {
    if (err.code === READABLE_ERROR_CODE) {
      // e.g. someone took the slot a moment ago: show it, and refresh the slots.
      errorMessage.value = `${err.message}.`
      takenTimes.value = await fetchWorkshopTakenTimes(props.workshop.id, preferredDate.value)
      preferredTime.value = ''
    } else {
      reportError(err, 'BookingForm: handleSubmit')
      errorMessage.value = 'Could not send your request. Please try again.'
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <FormProgress noun="booking request" />

    <FormSection
      :step="1"
      title="Your car"
      hint="So the workshop knows what to expect"
      :icon="CarFront"
    >
      <label>
        Your car
        <input
          v-model="carName"
          type="text"
          required
          maxlength="100"
          placeholder="e.g. Honda Civic EK9"
        />
      </label>
      <!-- one tap fills in a car from My garage -->
      <div v-if="cars.length" class="booking-form__garage">
        <span class="form-hint">From your garage:</span>
        <button
          v-for="car in cars"
          :key="car.id"
          type="button"
          class="choice-chip"
          :class="{ 'choice-chip--on': carName === car.name }"
          :aria-pressed="carName === car.name"
          @click="carName = car.name"
        >
          {{ car.name }}
        </button>
      </div>

      <label>
        What does the car need?
        <BaseTextarea
          v-model="problem"
          required
          :maxlength="1000"
          :rows="4"
          placeholder="e.g. Rough idle and hard to start when hot. Compression test needed."
        />
      </label>
    </FormSection>

    <FormSection
      :step="2"
      title="When"
      hint="Pick a free slot; the workshop confirms it"
      :icon="CalendarClock"
    >
      <label>
        Preferred date
        <BaseDatePicker v-model="preferredDate" required :min="today" />
      </label>
      <div class="form-stack">
        <span class="form-label">Time slot</span>
        <TimeSlotPicker
          v-model="preferredTime"
          :date="preferredDate"
          :taken="takenTimes"
          :loading="loadingTimes"
          required
        />
      </div>
    </FormSection>

    <FormSection
      :step="3"
      title="Your details"
      hint="How the workshop reaches you"
      :icon="UserRound"
    >
      <div class="form-row">
        <label>
          Your name
          <input v-model="customerName" type="text" required maxlength="60" autocomplete="name" />
        </label>
        <label>
          Phone number
          <BasePhoneInput v-model="contactPhone" required />
        </label>
      </div>
    </FormSection>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <BaseButton type="submit" :loading="submitting"> Send booking request </BaseButton>
  </form>
</template>

<style scoped>
.booking-form__garage {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: calc(-1 * var(--space-2));
}

.booking-form__garage .form-hint {
  margin: 0;
}
</style>

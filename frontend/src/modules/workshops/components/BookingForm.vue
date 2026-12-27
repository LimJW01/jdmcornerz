<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import BaseDatePicker from '@/shared/components/BaseDatePicker.vue'
import BasePhoneInput from '@/shared/components/BasePhoneInput.vue'
import FormProgress from '@/shared/components/FormProgress.vue'
import FormSection from '@/shared/components/FormSection.vue'
import TimeSlotPicker from '@/modules/workshops/components/TimeSlotPicker.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import GarageCarChips from '@/modules/garage/components/GarageCarChips.vue'
import { showToast } from '@/shared/composables/useToast'
import { createBooking, fetchWorkshopTakenTimes } from '@backend/workshops/bookingService'
import { reportError } from '@backend/shared/errorReportService'
import { refusalText } from '@/shared/utils/refusals'
import { addDays, todayIsoDate } from '@/shared/utils/dates'
import { formatPrice } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

const props = defineProps({
  workshop: { type: Object, required: true },
  // Booking a quote: the job is settled, so it is shown instead of asked.
  quoteRequest: { type: Object, default: null },
  quote: { type: Object, default: null },
})

const router = useRouter()
const { displayName, phone } = useAuth()

const today = todayIsoDate()

const carName = ref(props.quoteRequest?.carName ?? '')
const problem = ref(props.quoteRequest?.problem ?? '')
const preferredDate = ref(addDays(today, 1))
const preferredTime = ref('')

// The slots already taken on the chosen day, loaded whenever the day changes. If they cannot be
// loaded, every slot can be picked: the database still refuses one that is taken.
const takenTimes = ref([])
const loadingTimes = ref(false)

async function loadTakenTimes(day) {
  if (!day) return
  loadingTimes.value = true
  let times = []
  try {
    times = await fetchWorkshopTakenTimes(props.workshop.id, day)
  } catch (err) {
    reportError(err, 'BookingForm: loadTakenTimes')
  }
  if (day !== preferredDate.value) return // another day was picked while this one was loading
  takenTimes.value = times
  if (times.includes(preferredTime.value)) preferredTime.value = ''
  loadingTimes.value = false
}

watch(preferredDate, loadTakenTimes, { immediate: true })

const customerName = ref(displayName.value)
const contactPhone = ref(phone.value) // your saved number, see Account settings

const submitting = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''

  if (preferredDate.value < today) {
    errorMessage.value = t('Please choose today or a later date.')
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
      quoteRequestId: props.quoteRequest?.id,
      quotedPrice: props.quote?.price,
    })
    showToast(t('Request sent. The workshop will confirm or suggest another time.'))
    router.push({ name: 'my-bookings' })
  } catch (err) {
    // e.g. someone took the slot a moment ago: say so, and refresh the slots.
    const refusal = refusalText(err)
    if (refusal) loadTakenTimes(preferredDate.value)
    else reportError(err, 'BookingForm: handleSubmit')
    errorMessage.value = refusal || t('Could not send your request. Please try again.')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <FormProgress :noun="t('booking request')" />

    <dl v-if="quote" class="spec-list">
      <dt>{{ t('Quote') }}</dt>
      <dd>
        <strong>{{ formatPrice(quote.price) }}</strong>
      </dd>
      <dt>{{ t('Includes') }}</dt>
      <dd>{{ quote.message }}</dd>
      <dt>{{ t('Car') }}</dt>
      <dd>{{ carName }}</dd>
      <dt>{{ t('Job') }}</dt>
      <dd class="seller-text">{{ problem }}</dd>
    </dl>
    <FormSection
      v-else
      :step="1"
      :title="t('Your car')"
      :hint="t('So the workshop knows what to expect')"
    >
      <label>
        {{ t('Your car') }}
        <input
          v-model="carName"
          type="text"
          required
          maxlength="100"
          :placeholder="t('e.g. Honda Civic EK9')"
        />
      </label>
      <GarageCarChips v-model="carName" class="booking-form__garage" />

      <label>
        {{ t('What does the car need?') }}
        <BaseTextarea
          v-model="problem"
          required
          :maxlength="1000"
          :rows="4"
          :placeholder="t('e.g. Rough idle and hard to start when hot. Compression test needed.')"
        />
      </label>
    </FormSection>

    <FormSection
      :step="quote ? 1 : 2"
      :title="t('When')"
      :hint="t('Pick a free slot; the workshop confirms it')"
    >
      <label>
        {{ t('Preferred date') }}
        <BaseDatePicker v-model="preferredDate" required :min="today" />
      </label>
      <div class="form-stack">
        <span class="form-label">{{ t('Time slot') }}</span>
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
      :step="quote ? 2 : 3"
      :title="t('Your details')"
      :hint="t('How the workshop reaches you')"
    >
      <div class="form-row">
        <label>
          {{ t('Your name') }}
          <input v-model="customerName" type="text" required maxlength="60" autocomplete="name" />
        </label>
        <label>
          {{ t('Phone number') }}
          <BasePhoneInput v-model="contactPhone" required />
        </label>
      </div>
    </FormSection>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <BaseButton type="submit" :loading="submitting"> {{ t('Send booking request') }} </BaseButton>
  </form>
</template>

<style scoped>
.booking-form__garage {
  margin-top: calc(-1 * var(--space-2));
}
</style>

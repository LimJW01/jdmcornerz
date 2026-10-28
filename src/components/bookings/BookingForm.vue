<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import { useAuth } from '@/composables/useAuth'
import { useGarage } from '@/composables/useGarage'
import { TIME_SLOTS } from '@/constants/bookings'
import { createBooking } from '@/services/bookingService'
import { todayIsoDate } from '@/utils/format'

const props = defineProps({
  workshop: { type: Object, required: true },
})

const router = useRouter()
const { user } = useAuth()
const { cars } = useGarage() // used to suggest the owner's saved cars while typing

const today = todayIsoDate()

const carName = ref('')
const problem = ref('')
const preferredDate = ref('')
const preferredSlot = ref('morning')
const customerName = ref(user.value?.user_metadata?.display_name ?? '')
const contactPhone = ref('')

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
      preferredSlot: preferredSlot.value,
    })
    router.push({ name: 'my-bookings', query: { booked: '1' } })
  } catch (err) {
    console.error(err)
    errorMessage.value = 'Could not send your request. Please try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="booking-form" @submit.prevent="handleSubmit">
    <label>
      Your car
      <input
        v-model="carName"
        type="text"
        list="garage-cars"
        required
        maxlength="100"
        placeholder="Pick from your garage or type a car"
      />
      <datalist id="garage-cars">
        <option v-for="car in cars" :key="car.id" :value="car.name" />
      </datalist>
    </label>

    <label>
      What does the car need?
      <textarea
        v-model="problem"
        required
        maxlength="1000"
        rows="4"
        placeholder="e.g. Rough idle and hard to start when hot. Compression test needed."
      />
    </label>

    <div class="booking-form__row">
      <label>
        Preferred date
        <input v-model="preferredDate" type="date" required :min="today" />
      </label>
      <label>
        Time of day
        <BaseSelect
          v-model="preferredSlot"
          label="Time of day"
          :options="TIME_SLOTS"
          :allow-empty="false"
        />
      </label>
    </div>

    <div class="booking-form__row">
      <label>
        Your name
        <input v-model="customerName" type="text" required maxlength="60" autocomplete="name" />
      </label>
      <label>
        Phone number
        <input
          v-model="contactPhone"
          type="tel"
          required
          minlength="7"
          maxlength="20"
          autocomplete="tel"
          placeholder="e.g. 012-345 6789"
        />
      </label>
    </div>

    <p v-if="errorMessage" class="booking-form__error">{{ errorMessage }}</p>

    <BaseButton type="submit" :disabled="submitting">
      {{ submitting ? 'Sending...' : 'Send booking request' }}
    </BaseButton>
  </form>
</template>

<style scoped>
.booking-form {
  max-width: 520px;
  display: grid;
  gap: var(--space-3);
}

.booking-form__row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-3);
}

label {
  display: grid;
  gap: var(--space-1);
  font-size: 14px;
  color: var(--color-text-muted);
}

.booking-form__error {
  margin: 0;
  color: var(--color-accent);
  font-size: 14px;
}
</style>

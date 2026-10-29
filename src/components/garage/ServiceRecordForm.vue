<script setup>
import { reactive } from 'vue'
import { Plus } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseDatePicker from '@/components/common/BaseDatePicker.vue'
import { todayIsoDate } from '@/utils/dates'

// The form for adding one service or modification to a car's log.
// It does not save anything itself: it announces "submit" and the page does the saving,
// then the page calls the exposed reset() to empty the form again.
defineProps({
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['submit'])

const today = todayIsoDate()

const EMPTY_FORM = {
  serviceDate: today,
  description: '',
  mileageKm: '',
  cost: '',
  workshopName: '',
}
const form = reactive({ ...EMPTY_FORM })

function reset() {
  Object.assign(form, EMPTY_FORM)
}

function handleSubmit() {
  emit('submit', {
    serviceDate: form.serviceDate,
    description: form.description.trim(),
    workshopName: form.workshopName.trim(),
    // optional numbers: empty means "not given"
    mileageKm: form.mileageKm === '' ? null : Number(form.mileageKm),
    cost: form.cost === '' ? null : Number(form.cost),
  })
}

defineExpose({ reset })
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <div class="form-row">
      <label>
        Date
        <BaseDatePicker v-model="form.serviceDate" required :max="today" />
      </label>
      <label>
        Mileage (km, optional)
        <input v-model="form.mileageKm" type="number" min="0" max="2000000" />
      </label>
      <label>
        Cost (RM, optional)
        <input v-model="form.cost" type="number" min="0" max="10000000" />
      </label>
    </div>
    <div class="form-row">
      <label>
        What was done
        <input
          v-model="form.description"
          type="text"
          required
          minlength="2"
          maxlength="300"
          placeholder="e.g. Oil change and new spark plugs"
        />
      </label>
      <label>
        Workshop (optional)
        <input
          v-model="form.workshopName"
          type="text"
          maxlength="80"
          placeholder="e.g. Rotary Garage KL"
        />
      </label>
    </div>
    <BaseButton type="submit" :disabled="busy"><Plus :size="16" /> Add to log</BaseButton>
  </form>
</template>

<script setup>
import { reactive } from 'vue'
import { Plus } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseDatePicker from '@/shared/components/BaseDatePicker.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import { todayIsoDate } from '@/shared/utils/dates'
import { t } from '@/shared/composables/useLanguage'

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
  mileageKm: null,
  cost: null,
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
    mileageKm: form.mileageKm, // null when not given
    cost: form.cost,
  })
}

defineExpose({ reset })
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <div class="form-row">
      <label>
        {{ t('Date') }}
        <BaseDatePicker v-model="form.serviceDate" required :max="today" />
      </label>
      <label>
        {{ t('Mileage (optional)') }}
        <BaseNumberInput v-model="form.mileageKm" :max="2000000" suffix="km" />
      </label>
      <label>
        {{ t('Cost (optional)') }}
        <BaseNumberInput v-model="form.cost" :max="10000000" prefix="RM" />
      </label>
    </div>
    <div class="form-row">
      <label>
        {{ t('Work done') }}
        <input
          v-model="form.description"
          type="text"
          required
          minlength="2"
          maxlength="300"
          :placeholder="t('e.g. Oil change and new spark plugs')"
        />
      </label>
      <label>
        {{ t('Workshop (optional)') }}
        <input
          v-model="form.workshopName"
          type="text"
          maxlength="80"
          :placeholder="t('e.g. Rotary Garage KL')"
        />
      </label>
    </div>
    <BaseButton type="submit" :loading="busy"><Plus :size="16" /> {{ t('Add to log') }}</BaseButton>
  </form>
</template>

<script setup>
import { ref } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import PhotoPicker from '@/shared/components/PhotoPicker.vue'
import { t } from '@/shared/composables/useLanguage'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'

// What a workshop writes down when it finishes a booking, for the customer's Car Passport. It does
// not save anything itself: it announces "submit" with the report.
defineProps({
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['submit', 'cancel'])

const workDone = ref('')
const mileageKm = ref(null)
const photos = ref([])

function handleSubmit() {
  emit('submit', {
    workDone: workDone.value.trim(),
    mileageKm: mileageKm.value, // null when not given
    photos: photos.value,
  })
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <p class="form-hint">
      {{
        t(
          "This goes into the customer's Car Passport with your workshop's name. It cannot be changed afterwards.",
        )
      }}
    </p>
    <label>
      {{ t('Work done') }}
      <BaseTextarea
        v-model="workDone"
        required
        :minlength="2"
        :maxlength="500"
        :rows="3"
        :placeholder="t('e.g. Replaced timing belt, water pump and tensioner')"
      />
    </label>
    <label>
      {{ t('Mileage (optional)') }}
      <BaseNumberInput v-model="mileageKm" :max="2000000" suffix="km" />
    </label>
    <PhotoPicker v-model="photos" :bucket="PHOTO_BUCKETS.passports" />
    <p class="form-hint">{{ t('Photos are optional. Keep the number plate out of them.') }}</p>
    <div class="button-row">
      <BaseButton type="submit" :loading="busy">{{ t('Complete booking') }}</BaseButton>
      <BaseButton variant="ghost" :disabled="busy" @click="emit('cancel')">{{
        t('Cancel')
      }}</BaseButton>
    </div>
  </form>
</template>

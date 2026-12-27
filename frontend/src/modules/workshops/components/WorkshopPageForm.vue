<script setup>
import { reactive, ref } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCheckboxGroup from '@/shared/components/BaseCheckboxGroup.vue'
import BasePhoneInput from '@/shared/components/BasePhoneInput.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import FormSection from '@/shared/components/FormSection.vue'
import ShopfrontPhotos from '@/modules/workshops/components/ShopfrontPhotos.vue'
import { WORKSHOP_SPECIALTIES } from '@/modules/workshops/constants/workshops'
import { CAR_BRAND_OPTIONS } from '@/shared/constants/carOptions'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { t } from '@/shared/composables/useLanguage'

// What a workshop can change on its own page. It does not save anything itself: it announces
// "submit" with the new details, and the page does the saving.
const props = defineProps({
  workshop: { type: Object, required: true },
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const form = reactive({
  address: props.workshop.address,
  area: props.workshop.area,
  state: props.workshop.state,
  contactPhone: props.workshop.contactPhone,
  openingHours: props.workshop.openingHours,
  brands: [...props.workshop.brands],
  specialties: [...props.workshop.specialties],
  description: props.workshop.description,
})

const photos = ref([...props.workshop.photoPaths])

function handleSubmit() {
  emit('submit', {
    fields: {
      ...form,
      address: form.address.trim(),
      area: form.area.trim(),
      openingHours: form.openingHours.trim(),
      description: form.description.trim(),
    },
    photos: photos.value,
  })
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <FormSection
      :step="1"
      :title="t('Your shopfront')"
      :hint="t('So customers recognise your shop when they arrive')"
    >
      <ShopfrontPhotos v-model="photos" />
    </FormSection>

    <FormSection
      :step="2"
      :title="t('Where you are')"
      :hint="t('So customers can find and call you')"
    >
      <label>
        {{ t('Address (optional)') }}
        <input
          v-model="form.address"
          type="text"
          maxlength="200"
          :placeholder="t('e.g. 12 Jalan Segambut, 51200 Kuala Lumpur')"
        />
      </label>
      <div class="form-row">
        <label>
          {{ t('Area') }}
          <input v-model="form.area" type="text" required minlength="2" maxlength="60" />
        </label>
        <label>
          {{ t('State') }}
          <BaseSelect
            v-model="form.state"
            :label="t('Choose state')"
            :options="MALAYSIAN_STATE_OPTIONS"
            :allow-empty="false"
            required
          />
        </label>
      </div>
      <div class="form-row">
        <label>
          {{ t('Phone number (optional, shown to everyone)') }}
          <BasePhoneInput v-model="form.contactPhone" />
        </label>
        <label>
          {{ t('Opening hours (optional)') }}
          <input
            v-model="form.openingHours"
            type="text"
            maxlength="200"
            :placeholder="t('e.g. Mon to Sat, 9 am to 6 pm')"
          />
        </label>
      </div>
    </FormSection>

    <FormSection
      :step="3"
      :title="t('What you do')"
      :hint="t('Customers filter workshops by these')"
    >
      <div class="form-stack">
        <span class="form-label">{{ t('Car brands you work on') }}</span>
        <BaseCheckboxGroup
          v-model="form.brands"
          :options="CAR_BRAND_OPTIONS"
          :label="t('Car brands')"
        />
      </div>
      <div class="form-stack">
        <span class="form-label">{{ t('What you specialise in') }}</span>
        <BaseCheckboxGroup
          v-model="form.specialties"
          :options="WORKSHOP_SPECIALTIES"
          :label="t('Specialties')"
        />
      </div>
      <label>
        {{ t('About your workshop (optional)') }}
        <BaseTextarea
          v-model="form.description"
          :rows="5"
          :maxlength="1000"
          :placeholder="t('What you are known for, how long you have been running...')"
        />
      </label>
    </FormSection>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>
    <BaseButton type="submit" :loading="busy">{{ t('Save changes') }}</BaseButton>
  </form>
</template>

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
      title="Your shopfront"
      hint="So customers recognise your shop when they arrive"
    >
      <ShopfrontPhotos v-model="photos" />
    </FormSection>

    <FormSection :step="2" title="Where you are" hint="So customers can find and call you">
      <label>
        Address (optional)
        <input
          v-model="form.address"
          type="text"
          maxlength="200"
          placeholder="e.g. 12 Jalan Segambut, 51200 Kuala Lumpur"
        />
      </label>
      <div class="form-row">
        <label>
          Area
          <input v-model="form.area" type="text" required minlength="2" maxlength="60" />
        </label>
        <label>
          State
          <BaseSelect
            v-model="form.state"
            label="Choose state"
            :options="MALAYSIAN_STATE_OPTIONS"
            :allow-empty="false"
            required
          />
        </label>
      </div>
      <div class="form-row">
        <label>
          Phone number (optional, shown to everyone)
          <BasePhoneInput v-model="form.contactPhone" />
        </label>
        <label>
          Opening hours (optional)
          <input
            v-model="form.openingHours"
            type="text"
            maxlength="200"
            placeholder="e.g. Mon to Sat, 9 am to 6 pm"
          />
        </label>
      </div>
    </FormSection>

    <FormSection :step="3" title="What you do" hint="Customers filter workshops by these">
      <div class="form-stack">
        <span class="form-label">Car brands you work on</span>
        <BaseCheckboxGroup v-model="form.brands" :options="CAR_BRAND_OPTIONS" label="Car brands" />
      </div>
      <div class="form-stack">
        <span class="form-label">What you specialise in</span>
        <BaseCheckboxGroup
          v-model="form.specialties"
          :options="WORKSHOP_SPECIALTIES"
          label="Specialties"
        />
      </div>
      <label>
        About your workshop (optional)
        <BaseTextarea
          v-model="form.description"
          :rows="5"
          :maxlength="1000"
          placeholder="What you are known for, how long you have been running..."
        />
      </label>
    </FormSection>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>
    <BaseButton type="submit" :loading="busy">Save changes</BaseButton>
  </form>
</template>

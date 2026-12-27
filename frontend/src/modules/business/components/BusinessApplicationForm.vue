<script setup>
import { computed, reactive, ref } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import BaseCheckboxGroup from '@/shared/components/BaseCheckboxGroup.vue'
import BasePhoneInput from '@/shared/components/BasePhoneInput.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import FormProgress from '@/shared/components/FormProgress.vue'
import FormSection from '@/shared/components/FormSection.vue'
import ShopfrontPhotos from '@/modules/workshops/components/ShopfrontPhotos.vue'
import { BUSINESS_TYPES } from '@/modules/business/constants/business'
import { WORKSHOP_SPECIALTIES } from '@/modules/workshops/constants/workshops'
import { SERVICE_CATEGORIES } from '@/modules/carServices/constants/carServices'
import { CAR_BRAND_OPTIONS } from '@/shared/constants/carOptions'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { t } from '@/shared/composables/useLanguage'

// The form for applying to become a workshop, a dealer or a car service.
// It does not save anything itself: it announces "submit" and the page does the saving.
defineProps({
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const form = reactive({
  businessType: '',
  serviceCategory: '',
  businessName: '',
  ssmNumber: '',
  contactPhone: '',
  area: '',
  state: '',
  brands: [],
  specialties: [],
  description: '',
})

const photos = ref([]) // of the shopfront, for a workshop

const isWorkshop = computed(() => form.businessType === 'workshop')

function handleSubmit() {
  emit('submit', {
    fields: {
      ...form,
      businessName: form.businessName.trim(),
      ssmNumber: form.ssmNumber.trim().toUpperCase(),
      contactPhone: form.contactPhone.trim(),
      area: form.area.trim(),
      description: form.description.trim(),
      serviceCategory: form.businessType === 'service' ? form.serviceCategory : null,
      // brands, specialties and photos only mean something for a workshop
      brands: isWorkshop.value ? form.brands : [],
      specialties: isWorkshop.value ? form.specialties : [],
    },
    photos: isWorkshop.value ? photos.value : [],
  })
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <FormProgress :noun="t('application')" />

    <FormSection :step="1" title="Your business" hint="As registered with SSM">
      <div class="form-row">
        <label>
          Type of business
          <BaseSelect
            v-model="form.businessType"
            label="Choose type"
            :options="BUSINESS_TYPES"
            :allow-empty="false"
            required
          />
        </label>
        <label v-if="form.businessType === 'service'">
          Which service?
          <BaseSelect
            v-model="form.serviceCategory"
            label="Choose service"
            :options="SERVICE_CATEGORIES"
            :allow-empty="false"
            required
          />
        </label>
        <label>
          Business name
          <input
            v-model="form.businessName"
            type="text"
            required
            minlength="2"
            maxlength="80"
            placeholder="e.g. Rotary Garage KL"
          />
        </label>
      </div>

      <div class="form-row">
        <label>
          SSM registration number
          <input
            v-model="form.ssmNumber"
            type="text"
            required
            minlength="5"
            maxlength="20"
            placeholder="e.g. 202301012345"
          />
        </label>
        <label>
          Business phone number
          <BasePhoneInput v-model="form.contactPhone" required />
        </label>
      </div>
    </FormSection>

    <FormSection :step="2" title="Where you are" hint="So nearby drivers can find you">
      <div class="form-row">
        <label>
          Area
          <input
            v-model="form.area"
            type="text"
            required
            minlength="2"
            maxlength="60"
            placeholder="e.g. Cheras"
          />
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
    </FormSection>

    <FormSection :step="3" title="What you do" hint="What customers should know about you">
      <template v-if="isWorkshop">
        <div class="form-stack">
          <span class="form-label">Car brands you work on</span>
          <BaseCheckboxGroup
            v-model="form.brands"
            :options="CAR_BRAND_OPTIONS"
            label="Car brands"
          />
        </div>
        <div class="form-stack">
          <span class="form-label">What you specialise in</span>
          <BaseCheckboxGroup
            v-model="form.specialties"
            :options="WORKSHOP_SPECIALTIES"
            label="Specialties"
          />
        </div>
      </template>

      <label>
        About your business (optional)
        <BaseTextarea
          v-model="form.description"
          :rows="4"
          :maxlength="1000"
          placeholder="What you are known for, how long you have been running, opening hours..."
        />
      </label>
    </FormSection>

    <FormSection
      v-if="isWorkshop"
      :step="4"
      title="Your shopfront"
      hint="So customers recognise your shop when they arrive"
    >
      <ShopfrontPhotos v-model="photos" />
    </FormSection>

    <p class="form-hint">
      We check your SSM number{{ isWorkshop ? ' and signboard' : '' }} before approving. This
      usually takes 1–2 working days.
    </p>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <BaseButton type="submit" :loading="busy"> Send application </BaseButton>
  </form>
</template>

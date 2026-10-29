<script setup>
import { computed, reactive } from 'vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseCheckboxGroup from '@/components/common/BaseCheckboxGroup.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import { BUSINESS_TYPES, WORKSHOP_SPECIALTIES } from '@/constants/business'
import { CAR_BRANDS, MALAYSIAN_STATES } from '@/constants/cars'

// The form for applying to become a workshop or a dealer.
// It does not save anything itself: it announces "submit" and the page does the saving.
defineProps({
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const form = reactive({
  businessType: '',
  businessName: '',
  ssmNumber: '',
  contactPhone: '',
  area: '',
  state: '',
  brands: [],
  specialties: [],
  description: '',
})

const isWorkshop = computed(() => form.businessType === 'workshop')

function handleSubmit() {
  emit('submit', {
    ...form,
    businessName: form.businessName.trim(),
    ssmNumber: form.ssmNumber.trim().toUpperCase(),
    contactPhone: form.contactPhone.trim(),
    area: form.area.trim(),
    description: form.description.trim(),
    // brands and specialties only mean something for a workshop
    brands: isWorkshop.value ? form.brands : [],
    specialties: isWorkshop.value ? form.specialties : [],
  })
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <div class="form-row">
      <label>
        I run a
        <BaseSelect
          v-model="form.businessType"
          label="Choose type"
          :options="BUSINESS_TYPES"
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
        <input
          v-model="form.contactPhone"
          type="tel"
          required
          minlength="7"
          maxlength="20"
          placeholder="e.g. 03-1234 5678"
        />
      </label>
    </div>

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
          :options="MALAYSIAN_STATES"
          :allow-empty="false"
          required
        />
      </label>
    </div>

    <template v-if="isWorkshop">
      <div class="form-stack">
        <span class="form-label">Car brands you work on</span>
        <BaseCheckboxGroup v-model="form.brands" :options="CAR_BRANDS" label="Car brands" />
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
      <textarea
        v-model="form.description"
        rows="4"
        maxlength="1000"
        placeholder="What you are known for, how long you have been running, opening hours..."
      />
    </label>

    <p class="form-hint">
      We check your SSM number before approving. This usually takes 1–2 working days.
    </p>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <BaseButton type="submit" :disabled="busy">
      {{ busy ? 'Sending...' : 'Send application' }}
    </BaseButton>
  </form>
</template>

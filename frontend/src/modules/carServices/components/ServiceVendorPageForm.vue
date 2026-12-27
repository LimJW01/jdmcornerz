<script setup>
import { reactive } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import BasePhoneInput from '@/shared/components/BasePhoneInput.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import FormSection from '@/shared/components/FormSection.vue'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { t } from '@/shared/composables/useLanguage'

// What a service vendor can change on their own page. It does not save anything itself: it
// announces "submit" with the new details, and the page does the saving.
const props = defineProps({
  vendor: { type: Object, required: true },
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const form = reactive({
  priceFrom: props.vendor.priceFrom || null, // 0 means "not set yet"
  priceUnit: props.vendor.priceUnit,
  turnaround: props.vendor.turnaround,
  comesToYou: props.vendor.comesToYou,
  description: props.vendor.description,
  area: props.vendor.area,
  state: props.vendor.state,
  contactPhone: props.vendor.contactPhone,
})

function handleSubmit() {
  emit('submit', {
    ...form,
    priceFrom: form.priceFrom ?? 0,
    priceUnit: form.priceUnit.trim(),
    turnaround: form.turnaround.trim(),
    description: form.description.trim(),
    area: form.area.trim(),
  })
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <FormSection :step="1" :title="t('Your service')" :hint="t('What it costs and how it works')">
      <div class="form-row">
        <label>
          {{ t('Price from (optional)') }}
          <BaseNumberInput v-model="form.priceFrom" :min="1" :max="100000" prefix="RM" />
        </label>
        <label>
          {{ t('Price is for (optional)') }}
          <input
            v-model="form.priceUnit"
            type="text"
            maxlength="40"
            :placeholder="t('e.g. per trip, service fee')"
          />
        </label>
        <label>
          {{ t('How long it takes (optional)') }}
          <input
            v-model="form.turnaround"
            type="text"
            maxlength="60"
            :placeholder="t('e.g. Same day')"
          />
        </label>
      </div>
      <label class="checkbox-field">
        <input v-model="form.comesToYou" type="checkbox" />
        <span>{{ t('We go to the customer (the booking form then asks for their address)') }}</span>
      </label>
      <label>
        {{ t('About your service (optional)') }}
        <BaseTextarea
          v-model="form.description"
          :rows="5"
          :maxlength="1000"
          :placeholder="t('What is included, what customers should bring, opening hours...')"
        />
      </label>
    </FormSection>

    <FormSection
      :step="2"
      :title="t('Where you are')"
      :hint="t('So customers can find and call you')"
    >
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
        <label>
          {{ t('Phone number') }}
          <BasePhoneInput v-model="form.contactPhone" required />
        </label>
      </div>
    </FormSection>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>
    <BaseButton type="submit" :loading="busy">{{ t('Save changes') }}</BaseButton>
  </form>
</template>

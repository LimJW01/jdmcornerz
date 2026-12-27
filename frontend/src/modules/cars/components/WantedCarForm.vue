<script setup>
import { reactive } from 'vue'
import { useRoute } from 'vue-router'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import { CAR_BRAND_OPTIONS, CAR_YEARS, TRANSMISSIONS } from '@/shared/constants/carOptions'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { t } from '@/shared/composables/useLanguage'

// The car someone wants to buy. The page does the saving. A search on the Cars page that found
// nothing comes along in the address, e.g. ?brand=Honda&model=EK9, so it is not typed twice.
defineProps({
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['submit'])

const { query } = useRoute()
const form = reactive({
  brand: query.brand ?? '',
  model: query.model ?? '',
  yearFrom: null,
  maxPrice: Number(query.maxPrice) || null,
  maxMileageKm: null,
  transmission: '',
  state: query.state ?? '',
})
</script>

<template>
  <form
    class="form-stack surface-card panel"
    @submit.prevent="emit('submit', { ...form, model: form.model.trim() })"
  >
    <div class="form-row">
      <label>
        {{ t('Brand') }}
        <BaseSelect
          v-model="form.brand"
          :label="t('Choose brand')"
          :options="CAR_BRAND_OPTIONS"
          :allow-empty="false"
          required
        />
      </label>
      <label>
        {{ t('Model or chassis code') }}
        <input
          v-model="form.model"
          type="text"
          required
          pattern=".*[A-Za-z0-9].*"
          :title="t('Please type a model or chassis code, e.g. EK9.')"
          maxlength="60"
          :placeholder="t('e.g. Civic EK9')"
        />
      </label>
      <label>
        {{ t('Highest price (optional)') }}
        <BaseNumberInput v-model="form.maxPrice" prefix="RM" :min="1" :max="100000000" />
      </label>
    </div>
    <div class="form-row">
      <label>
        {{ t('From year (optional)') }}
        <BaseNumberInput
          v-model="form.yearFrom"
          :min="CAR_YEARS.oldest"
          :max="CAR_YEARS.newest"
          :group-digits="false"
        />
      </label>
      <label>
        {{ t('Highest mileage (optional)') }}
        <BaseNumberInput v-model="form.maxMileageKm" suffix="km" :min="1" :max="2000000" />
      </label>
      <label>
        {{ t('Gearbox') }}
        <BaseSelect
          v-model="form.transmission"
          :label="t('Any gearbox')"
          :options="TRANSMISSIONS"
        />
      </label>
      <label>
        {{ t('State') }}
        <BaseSelect
          v-model="form.state"
          :label="t('All states')"
          :options="MALAYSIAN_STATE_OPTIONS"
        />
      </label>
    </div>
    <div class="button-row">
      <BaseButton type="submit" :loading="busy">{{ t('Find this car') }}</BaseButton>
    </div>
  </form>
</template>

<script setup>
import { computed, reactive } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import { t } from '@/shared/composables/useLanguage'

// Adding a partner (or editing one: pass the existing `partner`). The page does the saving.
const props = defineProps({
  partner: { type: Object, default: null },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['submit', 'cancel'])

const KINDS = [
  {
    value: 'rentals',
    get label() {
      return t('Car rental company (Rentals page)')
    },
  },
  {
    value: 'cars',
    get label() {
      return t('Car marketplace (Cars page)')
    },
  },
]

const form = reactive({
  kind: props.partner?.kind ?? 'rentals',
  name: props.partner?.name ?? '',
  website: props.partner?.website ?? 'https://',
  areas: props.partner?.areas ?? '',
  description: props.partner?.description ?? '',
  licenceNumber: props.partner?.licenceNumber ?? '',
  priceFrom: props.partner?.priceFrom ?? null,
})
const isRental = computed(() => form.kind === 'rentals')

function handleSubmit() {
  emit('submit', {
    kind: form.kind,
    name: form.name.trim(),
    website: form.website.trim(),
    areas: form.areas.trim(),
    description: form.description.trim(),
    licenceNumber: isRental.value ? form.licenceNumber.trim() : '',
    priceFrom: isRental.value ? form.priceFrom : null,
  })
}
</script>

<template>
  <form class="form-stack surface-card panel" @submit.prevent="handleSubmit">
    <div class="form-row">
      <label>
        {{ t('Shown on') }}
        <BaseSelect
          v-model="form.kind"
          :label="t('Shown on')"
          :options="KINDS"
          :allow-empty="false"
        />
      </label>
      <label>
        {{ t('Company name') }}
        <input v-model="form.name" type="text" required minlength="2" maxlength="80" />
      </label>
    </div>
    <div class="form-row">
      <label>
        {{ t('Website (the page their button opens)') }}
        <input
          v-model="form.website"
          type="url"
          required
          pattern="https://\S+\.\S+"
          :title="t('Use the full address, starting with https://')"
          maxlength="500"
        />
        <span v-if="!isRental" class="form-hint">
          {{
            t(
              'To open their results for the car someone wants, put {car} in the address, e.g. https://partner.my/search?q={car}',
            )
          }}
        </span>
      </label>
      <label>
        {{ t('Areas') }}
        <input
          v-model="form.areas"
          type="text"
          required
          minlength="2"
          maxlength="100"
          :placeholder="t('e.g. Klang Valley, Penang')"
        />
      </label>
    </div>
    <div v-if="isRental" class="form-row">
      <label>
        {{ t('Rental licence number') }}
        <input v-model="form.licenceNumber" type="text" required maxlength="40" />
      </label>
      <label>
        {{ t('Price from, a day (optional)') }}
        <BaseNumberInput v-model="form.priceFrom" prefix="RM" :min="1" :max="100000" />
      </label>
    </div>
    <label>
      {{ t('Description (optional)') }}
      <BaseTextarea
        v-model="form.description"
        :rows="2"
        :maxlength="300"
        :placeholder="t('What they are known for, e.g. GR86 and Civic Type R, airport pick-up')"
      />
    </label>
    <div class="button-row">
      <BaseButton type="submit" :loading="busy">
        {{ partner ? t('Save changes') : t('Add partner') }}
      </BaseButton>
      <BaseButton variant="ghost" @click="emit('cancel')">{{ t('Cancel') }}</BaseButton>
    </div>
  </form>
</template>

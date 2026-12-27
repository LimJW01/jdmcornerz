<script setup>
import { computed, reactive, ref } from 'vue'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import BasePhoneInput from '@/shared/components/BasePhoneInput.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import FormProgress from '@/shared/components/FormProgress.vue'
import FormSection from '@/shared/components/FormSection.vue'
import PhotoPicker from '@/shared/components/PhotoPicker.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import { CAR_BRAND_OPTIONS, CAR_YEARS, TRANSMISSIONS } from '@/shared/constants/carOptions'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { t } from '@/shared/composables/useLanguage'

// The form for posting a car (and for editing one: pass the existing `car`).
// It does not save anything itself: it announces "submit" and the page does the saving.
const props = defineProps({
  car: { type: Object, default: null },
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const { displayName, phone } = useAuth()
const isEdit = computed(() => props.car !== null)

const submitLabel = computed(() => {
  return isEdit.value ? t('Save changes') : t('Post car')
})

const form = reactive({
  title: props.car?.title ?? '',
  brand: props.car?.brand ?? '',
  model: props.car?.model ?? '',
  chassis: props.car?.chassis ?? '',
  year: props.car?.year ?? null,
  mileageKm: props.car?.mileageKm ?? null,
  price: props.car?.price ?? null,
  transmission: props.car?.transmission ?? '',
  state: props.car?.state ?? '',
  description: props.car?.description ?? '',
  sellerName: props.car?.sellerName ?? displayName.value,
  contactPhone: props.car?.contactPhone ?? phone.value, // your saved number, see Account settings
})

// The photos in order: already stored ones (paths) and newly chosen ones (files).
const photos = ref(props.car ? [...props.car.photoPaths] : [])

// ---------- Sending ----------
function handleSubmit() {
  emit('submit', {
    fields: {
      ...form,
      title: form.title.trim(),
      model: form.model.trim(),
      chassis: form.chassis.trim().toUpperCase(),
      description: form.description.trim(),
      sellerName: form.sellerName.trim(),
      contactPhone: form.contactPhone.trim(),
    },
    photos: photos.value,
  })
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <FormProgress :noun="t('listing')" />

    <FormSection :step="1" :title="t('The car')" :hint="t('What buyers search for first')">
      <label>
        {{ t('Title') }}
        <input
          v-model="form.title"
          type="text"
          required
          minlength="3"
          maxlength="100"
          :placeholder="t('e.g. 1999 Mazda RX-7 FD3S Type RS, rebuilt 13B')"
        />
      </label>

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
          {{ t('Model') }}
          <input
            v-model="form.model"
            type="text"
            required
            maxlength="60"
            :placeholder="t('e.g. RX-7')"
          />
        </label>
        <label>
          {{ t('Chassis code (optional)') }}
          <input v-model="form.chassis" type="text" maxlength="20" :placeholder="t('e.g. FD3S')" />
        </label>
      </div>

      <div class="form-row">
        <label>
          {{ t('Year') }}
          <BaseNumberInput
            v-model="form.year"
            required
            :min="CAR_YEARS.oldest"
            :max="CAR_YEARS.newest"
            :group-digits="false"
          />
        </label>
        <label>
          {{ t('Mileage') }}
          <BaseNumberInput v-model="form.mileageKm" required :max="2000000" suffix="km" />
        </label>
        <label>
          {{ t('Transmission') }}
          <BaseSelect
            v-model="form.transmission"
            :label="t('Choose transmission')"
            :options="TRANSMISSIONS"
            :allow-empty="false"
            required
          />
        </label>
      </div>
    </FormSection>

    <FormSection
      :step="2"
      :title="t('Price and location')"
      :hint="t('Where the car can be viewed')"
    >
      <div class="form-row">
        <label>
          {{ t('Price') }}
          <BaseNumberInput v-model="form.price" required :min="1" :max="100000000" prefix="RM" />
        </label>
        <label>
          {{ t('Location') }}
          <BaseSelect
            v-model="form.state"
            :label="t('Choose state')"
            :options="MALAYSIAN_STATE_OPTIONS"
            :allow-empty="false"
            required
          />
        </label>
      </div>
    </FormSection>

    <FormSection
      :step="3"
      :title="t('Photos and story')"
      :hint="t('Listings with clear photos get far more calls')"
    >
      <PhotoPicker v-model="photos" :bucket="PHOTO_BUCKETS.cars" required />
      <label>
        {{ t('Description') }}
        <BaseTextarea
          v-model="form.description"
          :rows="6"
          :maxlength="3000"
          :placeholder="t('Condition, modifications, service history, reason for selling...')"
        />
      </label>
    </FormSection>

    <FormSection :step="4" :title="t('How buyers reach you')" :hint="t('Shown on your listing')">
      <div class="form-row">
        <label>
          {{ t('Seller name') }}
          <input v-model="form.sellerName" type="text" required maxlength="60" />
        </label>
        <label>
          {{ t('Phone number (shown to everyone)') }}
          <BasePhoneInput v-model="form.contactPhone" required />
        </label>
      </div>
    </FormSection>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <BaseButton type="submit" :loading="busy">
      {{ submitLabel }}
    </BaseButton>
  </form>
</template>

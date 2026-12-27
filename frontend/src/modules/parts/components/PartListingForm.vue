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
import { CAR_BRAND_OPTIONS } from '@/shared/constants/carOptions'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { PART_CATEGORIES } from '@/modules/parts/constants/parts'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { t } from '@/shared/composables/useLanguage'

// The form for posting a part (and for editing one: pass the existing `part`).
// It does not save anything itself: it announces "submit" and the page does the saving.
const props = defineProps({
  part: { type: Object, default: null },
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const { displayName, phone } = useAuth()
const isEdit = computed(() => props.part !== null)

const submitLabel = computed(() => {
  return isEdit.value ? t('Save changes') : t('Post part')
})

const form = reactive({
  title: props.part?.title ?? '',
  category: props.part?.category ?? '',
  brand: props.part?.brand ?? '',
  chassis: props.part?.chassis ?? '',
  engine: props.part?.engine ?? '',
  grade: props.part?.grade ?? '',
  price: props.part?.price ?? null,
  state: props.part?.state ?? '',
  includes: props.part?.includes ?? '',
  description: props.part?.description ?? '',
  sellerName: props.part?.sellerName ?? displayName.value,
  contactPhone: props.part?.contactPhone ?? phone.value, // your saved number, see Account settings
})

// The photos in order: already stored ones (paths) and newly chosen ones (files).
const photos = ref(props.part ? [...props.part.photoPaths] : [])

function handleSubmit() {
  emit('submit', {
    fields: {
      ...form,
      title: form.title.trim(),
      chassis: form.chassis.trim().toUpperCase(),
      engine: form.engine.trim().toUpperCase(),
      grade: form.grade.trim(),
      includes: form.includes.trim(),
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

    <FormSection :step="1" :title="t('The part')" :hint="t('What it is and which cars it fits')">
      <label>
        {{ t('Title') }}
        <input
          v-model="form.title"
          type="text"
          required
          minlength="3"
          maxlength="100"
          :placeholder="t('e.g. FD3S RX-7 front half-cut with 13B-REW')"
        />
      </label>

      <div class="form-row">
        <label>
          {{ t('Type of part') }}
          <BaseSelect
            v-model="form.category"
            :label="t('Choose type')"
            :options="PART_CATEGORIES"
            :allow-empty="false"
            required
          />
        </label>
        <label>
          {{ t('Car brand it fits') }}
          <BaseSelect
            v-model="form.brand"
            :label="t('Choose brand')"
            :options="CAR_BRAND_OPTIONS"
            :allow-empty="false"
            required
          />
        </label>
      </div>

      <div class="form-row">
        <label>
          {{ t('Chassis code (optional)') }}
          <input v-model="form.chassis" type="text" maxlength="20" :placeholder="t('e.g. FD3S')" />
        </label>
        <label>
          {{ t('Engine code (optional)') }}
          <input
            v-model="form.engine"
            type="text"
            maxlength="20"
            :placeholder="t('e.g. 13B-REW')"
          />
        </label>
        <label>
          {{ t('Grade (optional)') }}
          <input
            v-model="form.grade"
            type="text"
            maxlength="40"
            :placeholder="t('e.g. Auction grade 4')"
          />
        </label>
      </div>

      <label>
        {{ t('What is included (optional)') }}
        <input
          v-model="form.includes"
          type="text"
          maxlength="200"
          :placeholder="t('e.g. Engine, ECU, wiring, gearbox')"
        />
      </label>
    </FormSection>

    <FormSection
      :step="2"
      :title="t('Price and location')"
      :hint="t('Where the part can be collected')"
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
      :title="t('Photos and details')"
      :hint="t('Show the condition, any damage and the part numbers')"
    >
      <PhotoPicker v-model="photos" :bucket="PHOTO_BUCKETS.parts" required />
      <label>
        {{ t('Description (optional)') }}
        <BaseTextarea
          v-model="form.description"
          :rows="5"
          :maxlength="3000"
          :placeholder="t('Condition, mileage, any damage, delivery or pickup...')"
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

    <BaseButton type="submit" :loading="busy">{{ submitLabel }}</BaseButton>
  </form>
</template>

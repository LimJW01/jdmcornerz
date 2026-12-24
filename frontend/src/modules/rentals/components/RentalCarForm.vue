<script setup>
import { computed, reactive, ref } from 'vue'
import { Camera, CarFront, MapPin, Phone, Tag } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import BasePhoneInput from '@/shared/components/BasePhoneInput.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import BaseTextarea from '@/shared/components/BaseTextarea.vue'
import FormProgress from '@/shared/components/FormProgress.vue'
import FormSection from '@/shared/components/FormSection.vue'
import PhotoPicker from '@/shared/components/PhotoPicker.vue'
import { useAuth } from '@/modules/account/composables/useAuth'
import {
  CAR_BRAND_OPTIONS,
  CAR_YEARS,
  MALAYSIAN_STATE_OPTIONS,
  TRANSMISSIONS,
} from '@/modules/cars/constants/cars'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { MAX_RENTAL_DAYS, SEAT_OPTIONS } from '@/modules/rentals/constants/rentals'

// The form for offering a car for rent (and for editing one: pass the existing `car`).
// It does not save anything itself: it announces "submit" and the page does the saving.
const props = defineProps({
  car: { type: Object, default: null },
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const { displayName, phone } = useAuth()
const submitLabel = computed(() => (props.car ? 'Save changes' : 'List car for rent'))

const form = reactive({
  title: props.car?.title ?? '',
  brand: props.car?.brand ?? '',
  model: props.car?.model ?? '',
  chassis: props.car?.chassis ?? '',
  year: props.car?.year ?? null,
  transmission: props.car?.transmission ?? '',
  seats: props.car?.seats ?? 4,
  dailyRate: props.car?.dailyRate ?? null,
  deposit: props.car?.deposit ?? null,
  minDays: props.car?.minDays ?? 1,
  dailyKmLimit: props.car?.dailyKmLimit ?? null,
  state: props.car?.state ?? '',
  pickupArea: props.car?.pickupArea ?? '',
  description: props.car?.description ?? '',
  ownerName: props.car?.ownerName ?? displayName.value,
  contactPhone: props.car?.contactPhone ?? phone.value, // your saved number, see Account settings
})

// The photos in order: already stored ones (paths) and newly chosen ones (files).
const photos = ref(props.car ? [...props.car.photoPaths] : [])

function handleSubmit() {
  emit('submit', {
    fields: {
      ...form,
      title: form.title.trim(),
      model: form.model.trim(),
      chassis: form.chassis.trim().toUpperCase(),
      pickupArea: form.pickupArea.trim(),
      description: form.description.trim(),
      ownerName: form.ownerName.trim(),
      contactPhone: form.contactPhone.trim(),
    },
    photos: photos.value,
  })
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <FormProgress noun="rental listing" />

    <FormSection :step="1" title="The car" hint="What renters will drive" :icon="CarFront">
      <label>
        Title
        <input
          v-model="form.title"
          type="text"
          required
          minlength="3"
          maxlength="100"
          placeholder="e.g. Honda Civic Type R FK8, perfect for weekend trips"
        />
      </label>

      <div class="form-row">
        <label>
          Brand
          <BaseSelect
            v-model="form.brand"
            label="Choose brand"
            :options="CAR_BRAND_OPTIONS"
            :allow-empty="false"
            required
          />
        </label>
        <label>
          Model
          <input
            v-model="form.model"
            type="text"
            required
            maxlength="60"
            placeholder="e.g. Civic Type R"
          />
        </label>
        <label>
          Chassis code (optional)
          <input v-model="form.chassis" type="text" maxlength="20" placeholder="e.g. FK8" />
        </label>
      </div>

      <div class="form-row">
        <label>
          Year
          <BaseNumberInput
            v-model="form.year"
            required
            :min="CAR_YEARS.oldest"
            :max="CAR_YEARS.newest"
            :group-digits="false"
          />
        </label>
        <label>
          Transmission
          <BaseSelect
            v-model="form.transmission"
            label="Choose transmission"
            :options="TRANSMISSIONS"
            :allow-empty="false"
            required
          />
        </label>
        <label>
          Seats
          <BaseSelect
            v-model="form.seats"
            label="Seats"
            :options="SEAT_OPTIONS"
            :allow-empty="false"
            required
          />
        </label>
      </div>
    </FormSection>

    <FormSection
      :step="2"
      title="Price and rules"
      hint="Renters can still make you an offer"
      :icon="Tag"
    >
      <div class="form-row">
        <label>
          Price per day
          <BaseNumberInput v-model="form.dailyRate" required :min="1" :max="100000" prefix="RM" />
        </label>
        <label>
          Deposit (optional)
          <BaseNumberInput v-model="form.deposit" :max="1000000" prefix="RM" />
        </label>
      </div>
      <div class="form-row">
        <label>
          Shortest rental
          <BaseNumberInput
            v-model="form.minDays"
            required
            :min="1"
            :max="MAX_RENTAL_DAYS"
            suffix="days"
          />
        </label>
        <label>
          Kilometres per day (optional)
          <BaseNumberInput
            v-model="form.dailyKmLimit"
            :min="1"
            :max="5000"
            suffix="km"
            placeholder="Unlimited"
          />
        </label>
      </div>
    </FormSection>

    <FormSection :step="3" title="Pick-up" hint="Where renters collect the car" :icon="MapPin">
      <div class="form-row">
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
        <label>
          Area
          <input
            v-model="form.pickupArea"
            type="text"
            required
            minlength="2"
            maxlength="80"
            placeholder="e.g. Bangsar, near the LRT"
          />
        </label>
      </div>
    </FormSection>

    <FormSection
      :step="4"
      title="Photos and description"
      hint="Clear photos and house rules build trust"
      :icon="Camera"
    >
      <PhotoPicker v-model="photos" :bucket="PHOTO_BUCKETS.cars" required />
      <label>
        Description (optional)
        <BaseTextarea
          v-model="form.description"
          :rows="5"
          :maxlength="3000"
          placeholder="Condition, mods, fuel policy, no smoking, no track use, licence needed..."
        />
      </label>
    </FormSection>

    <FormSection :step="5" title="How renters reach you" hint="Shown on your listing" :icon="Phone">
      <div class="form-row">
        <label>
          Your name
          <input v-model="form.ownerName" type="text" required maxlength="60" />
        </label>
        <label>
          Phone number (shown to everyone)
          <BasePhoneInput v-model="form.contactPhone" required />
        </label>
      </div>
    </FormSection>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <BaseButton type="submit" :loading="busy">{{ submitLabel }}</BaseButton>
  </form>
</template>

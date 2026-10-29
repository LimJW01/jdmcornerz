<script setup>
import { computed, reactive, ref } from 'vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import PhotoPicker from '@/components/common/PhotoPicker.vue'
import { useAuth } from '@/composables/useAuth'
import { CAR_BRANDS, MALAYSIAN_STATES, TRANSMISSIONS } from '@/constants/cars'

// The form for posting a car (and for editing one: pass the existing `listing`).
// It does not save anything itself: it announces "submit" and the page does the saving.
const props = defineProps({
  car: { type: Object, default: null },
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const { displayName } = useAuth()
const isEdit = computed(() => props.listing !== null)

const submitLabel = computed(() => {
  if (props.busy) return 'Saving...'
  return isEdit.value ? 'Save changes' : 'Post car'
})

const form = reactive({
  title: props.car?.title ?? '',
  brand: props.car?.brand ?? '',
  model: props.car?.model ?? '',
  chassis: props.car?.chassis ?? '',
  year: props.car?.year ?? '',
  mileageKm: props.car?.mileageKm ?? '',
  price: props.car?.price ?? '',
  transmission: props.car?.transmission ?? '',
  state: props.car?.state ?? '',
  description: props.car?.description ?? '',
  sellerName: props.car?.sellerName ?? displayName.value,
  contactPhone: props.car?.contactPhone ?? '',
})

// Photos can only be chosen when posting a new car.
const photos = ref([])
const photoError = ref('')

// ---------- Sending ----------
function handleSubmit() {
  photoError.value = ''
  if (!isEdit.value && photos.value.length === 0) {
    photoError.value = 'Please add at least one photo.'
    return
  }
  emit('submit', {
    fields: {
      ...form,
      title: form.title.trim(),
      model: form.model.trim(),
      chassis: form.chassis.trim().toUpperCase(),
      description: form.description.trim(),
      sellerName: form.sellerName.trim(),
      contactPhone: form.contactPhone.trim(),
      year: Number(form.year),
      mileageKm: Number(form.mileageKm),
      price: Number(form.price),
    },
    files: photos.value,
  })
}
</script>

<template>
  <form class="form-stack" @submit.prevent="handleSubmit">
    <label>
      Title
      <input
        v-model="form.title"
        type="text"
        required
        minlength="3"
        maxlength="100"
        placeholder="e.g. 1999 Mazda RX-7 FD3S Type RS, rebuilt 13B"
      />
    </label>

    <div class="form-row">
      <label>
        Brand
        <BaseSelect
          v-model="form.brand"
          label="Choose brand"
          :options="CAR_BRANDS"
          :allow-empty="false"
          required
        />
      </label>
      <label>
        Model
        <input v-model="form.model" type="text" required maxlength="60" placeholder="e.g. RX-7" />
      </label>
      <label>
        Chassis code (optional)
        <input v-model="form.chassis" type="text" maxlength="20" placeholder="e.g. FD3S" />
      </label>
    </div>

    <div class="form-row">
      <label>
        Year
        <input v-model="form.year" type="number" required min="1950" max="2100" />
      </label>
      <label>
        Mileage (km)
        <input v-model="form.mileageKm" type="number" required min="0" max="2000000" />
      </label>
      <label>
        Price (RM)
        <input v-model="form.price" type="number" required min="1" max="100000000" />
      </label>
    </div>

    <div class="form-row">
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
        Location
        <BaseSelect
          v-model="form.state"
          label="Choose state"
          :options="MALAYSIAN_STATES"
          :allow-empty="false"
          required
        />
      </label>
    </div>

    <label>
      Description
      <textarea
        v-model="form.description"
        rows="6"
        maxlength="3000"
        placeholder="Condition, modifications, service history, reason for selling..."
      />
    </label>

    <div class="form-row">
      <label>
        Seller name
        <input v-model="form.sellerName" type="text" required maxlength="60" />
      </label>
      <label>
        Phone number (shown to everyone)
        <input
          v-model="form.contactPhone"
          type="tel"
          required
          minlength="7"
          maxlength="20"
          placeholder="e.g. 012-345 6789"
        />
      </label>
    </div>

    <template v-if="!isEdit">
      <PhotoPicker v-model="photos" />
      <p v-if="photoError" class="form-message form-message--error">{{ photoError }}</p>
    </template>
    <p v-else class="form-hint">Photos cannot be changed after posting (coming later).</p>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <BaseButton type="submit" :disabled="busy">
      {{ submitLabel }}
    </BaseButton>
  </form>
</template>

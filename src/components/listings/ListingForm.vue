<script setup>
import { X } from 'lucide-vue-next'
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import { useAuth } from '@/composables/useAuth'
import {
  ALLOWED_PHOTO_TYPES,
  CAR_BRANDS,
  MALAYSIAN_STATES,
  MAX_PHOTOS,
  MAX_PHOTO_BYTES,
  TRANSMISSIONS,
} from '@/constants/cars'

// The form for posting a car (and for editing one: pass the existing `listing`).
// It does not save anything itself: it announces "submit" and the page does the saving.
const props = defineProps({
  listing: { type: Object, default: null },
  busy: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
})

const emit = defineEmits(['submit'])

const { displayName } = useAuth()
const isEdit = computed(() => props.listing !== null)

const submitLabel = computed(() => {
  if (props.busy) return 'Saving...'
  return isEdit.value ? 'Save changes' : 'Post listing'
})

const form = reactive({
  title: props.listing?.title ?? '',
  brand: props.listing?.brand ?? '',
  model: props.listing?.model ?? '',
  chassis: props.listing?.chassis ?? '',
  year: props.listing?.year ?? '',
  mileageKm: props.listing?.mileageKm ?? '',
  price: props.listing?.price ?? '',
  transmission: props.listing?.transmission ?? '',
  state: props.listing?.state ?? '',
  description: props.listing?.description ?? '',
  sellerName: props.listing?.sellerName ?? displayName.value,
  contactPhone: props.listing?.contactPhone ?? '',
})

// ---------- Photos (only when posting a new car) ----------
const photos = ref([]) // each: { file, url } where url is a local preview
const photoError = ref('')

function handlePhotosChosen(event) {
  photoError.value = ''
  for (const file of event.target.files) {
    if (photos.value.length >= MAX_PHOTOS) {
      photoError.value = `You can add up to ${MAX_PHOTOS} photos.`
      break
    }
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      photoError.value = 'Photos must be JPG, PNG or WebP files.'
      continue
    }
    if (file.size > MAX_PHOTO_BYTES) {
      photoError.value = `"${file.name}" is bigger than 5 MB.`
      continue
    }
    photos.value.push({ file, url: URL.createObjectURL(file) })
  }
  event.target.value = '' // lets the user pick the same file again
}

function removePhoto(index) {
  URL.revokeObjectURL(photos.value[index].url)
  photos.value.splice(index, 1)
}

onBeforeUnmount(() => photos.value.forEach((photo) => URL.revokeObjectURL(photo.url)))

// ---------- Sending ----------
function handleSubmit() {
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
    files: photos.value.map((photo) => photo.file),
  })
}
</script>

<template>
  <form class="listing-form" @submit.prevent="handleSubmit">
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

    <div class="listing-form__row">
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

    <div class="listing-form__row">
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

    <div class="listing-form__row">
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

    <div class="listing-form__row">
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

    <section v-if="!isEdit" class="listing-form__photos">
      <p class="listing-form__photos-title">Photos ({{ photos.length }}/{{ MAX_PHOTOS }})</p>
      <p class="listing-form__hint">
        JPG, PNG or WebP, up to 5 MB each. The first photo is the cover.
      </p>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        :disabled="photos.length >= MAX_PHOTOS"
        @change="handlePhotosChosen"
      />
      <div v-if="photos.length" class="listing-form__previews">
        <div v-for="(photo, index) in photos" :key="photo.url" class="listing-form__preview">
          <img :src="photo.url" alt="Selected photo" />
          <button type="button" aria-label="Remove photo" @click="removePhoto(index)">
            <X :size="14" />
          </button>
        </div>
      </div>
      <p v-if="photoError" class="form-message form-message--error">{{ photoError }}</p>
    </section>
    <p v-else class="listing-form__hint">Photos cannot be changed after posting (coming later).</p>

    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>

    <BaseButton type="submit" :disabled="busy">
      {{ submitLabel }}
    </BaseButton>
  </form>
</template>

<style scoped>
.listing-form {
  max-width: 640px;
  display: grid;
  gap: var(--space-3);
}

.listing-form__row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: var(--space-3);
}

.listing-form__photos {
  display: grid;
  gap: var(--space-2);
}

.listing-form__photos-title {
  margin: 0;
  font-size: 14px;
}

.listing-form__hint {
  margin: 0;
  font-size: 13px;
  color: var(--color-text-muted);
}

.listing-form__previews {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
  gap: var(--space-2);
}

.listing-form__preview {
  position: relative;
  aspect-ratio: 1;
}

.listing-form__preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-md);
}

.listing-form__preview button {
  position: absolute;
  top: 4px;
  right: 4px;
  border: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  cursor: pointer;
}
</style>

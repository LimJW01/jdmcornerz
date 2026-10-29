<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { X } from 'lucide-vue-next'
import { ALLOWED_PHOTO_TYPES, MAX_PHOTOS, MAX_PHOTO_BYTES } from '@/constants/photos'

// Lets a seller choose photos before posting, with small previews and a remove button on each.
//   <PhotoPicker v-model="files" />   files: the chosen File objects, in order (first = cover)
const files = defineModel({ type: Array, required: true })

// Local preview addresses for the chosen files (same order as `files`).
const previews = ref([])
const errorMessage = ref('')

function handleChosen(event) {
  errorMessage.value = ''
  for (const file of event.target.files) {
    if (files.value.length >= MAX_PHOTOS) {
      errorMessage.value = `You can add up to ${MAX_PHOTOS} photos.`
      break
    }
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      errorMessage.value = 'Photos must be JPG, PNG or WebP files.'
      continue
    }
    if (file.size > MAX_PHOTO_BYTES) {
      errorMessage.value = `"${file.name}" is bigger than 5 MB.`
      continue
    }
    files.value = [...files.value, file]
    previews.value.push(URL.createObjectURL(file))
  }
  event.target.value = '' // lets the user pick the same file again
}

function remove(index) {
  URL.revokeObjectURL(previews.value[index])
  previews.value.splice(index, 1)
  files.value = files.value.filter((_, i) => i !== index)
}

onBeforeUnmount(() => previews.value.forEach((url) => URL.revokeObjectURL(url)))
</script>

<template>
  <section class="photo-picker">
    <p class="photo-picker__title">Photos ({{ files.length }}/{{ MAX_PHOTOS }})</p>
    <p class="photo-picker__hint">
      JPG, PNG or WebP, up to 5 MB each. The first photo is the cover.
    </p>
    <input
      type="file"
      :accept="ALLOWED_PHOTO_TYPES.join(',')"
      multiple
      :disabled="files.length >= MAX_PHOTOS"
      @change="handleChosen"
    />
    <div v-if="previews.length" class="photo-picker__previews">
      <div v-for="(url, index) in previews" :key="url" class="photo-picker__preview">
        <img :src="url" alt="Selected photo" />
        <button type="button" aria-label="Remove photo" @click="remove(index)">
          <X :size="14" />
        </button>
      </div>
    </div>
    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>
  </section>
</template>

<style scoped>
.photo-picker {
  display: grid;
  gap: var(--space-2);
}

.photo-picker__title {
  margin: 0;
  font-size: 14px;
}

.photo-picker__hint {
  margin: 0;
  font-size: 13px;
  color: var(--color-text-muted);
}

.photo-picker__previews {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
  gap: var(--space-2);
}

.photo-picker__preview {
  position: relative;
  aspect-ratio: 1;
}

.photo-picker__preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-md);
}

.photo-picker__preview button {
  position: absolute;
  top: 4px;
  right: 4px;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  cursor: pointer;
}
</style>

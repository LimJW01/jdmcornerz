<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { ChevronLeft, ImagePlus, Star, X } from 'lucide-vue-next'
import { ALLOWED_PHOTO_TYPES, MAX_PHOTOS } from '@/shared/constants/photos'
import { preparePhoto } from '@/shared/utils/preparePhoto'
import { getPhotoUrl } from '@backend/shared/photoService'
import { t } from '@/shared/composables/useLanguage'

// Lets a seller choose a listing's photos: drag them onto the box (or click to choose),
// see previews, drag previews to change the order, pick the cover photo, and remove photos.
// Works the same when posting and when editing (then the listing's current photos show first).
//   <PhotoPicker v-model="photos" :bucket="PHOTO_BUCKETS.cars" required />
//   photos: in order (the first one is the cover); each is either already stored (its path)
//           or newly chosen (a File)
//   bucket: where stored photos are kept, to show them
//   required: the form will not submit without at least one photo
const props = defineProps({
  bucket: { type: String, required: true },
  required: { type: Boolean, default: false },
})

const photos = defineModel({ type: Array, required: true })

// What is shown: [{ photo, url }] in the same order as `photos`.
// The url of a new file is a local preview, made once and freed again when no longer needed.
function toPreview(photo) {
  const url =
    typeof photo === 'string' ? getPhotoUrl(props.bucket, photo) : URL.createObjectURL(photo)
  return { photo, url }
}

function freePreview(preview) {
  if (typeof preview.photo !== 'string') URL.revokeObjectURL(preview.url)
}

const previews = ref(photos.value.map(toPreview))
const errorMessage = ref('')
const fileInput = ref(null)
const requiredField = ref(null)
const isPreparing = ref(false) // chosen photos are being made smaller
const isDraggingFiles = ref(false) // files from the computer are over the drop box
const draggedIndex = ref(null) // the preview being dragged to a new place

const isFull = computed(() => previews.value.length >= MAX_PHOTOS)

function setPreviews(list) {
  previews.value = list
  photos.value = list.map((preview) => preview.photo)
}

async function addFiles(chosenFiles) {
  errorMessage.value = ''
  isPreparing.value = true
  for (const file of chosenFiles) {
    if (isFull.value) {
      errorMessage.value = t('You can add up to {maxPhotos} photos.', { maxPhotos: MAX_PHOTOS })
      break
    }
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      errorMessage.value = t('Photos must be JPG, PNG or WebP files.')
      continue
    }
    try {
      const photo = await preparePhoto(file)
      setPreviews([...previews.value, toPreview(photo)])
    } catch {
      errorMessage.value = t('"{name}" could not be opened. Please choose another photo.', {
        name: file.name,
      })
    }
  }
  isPreparing.value = false
  // Tell the form (its progress bar and mistake messages) once the photos are really there.
  await nextTick()
  requiredField.value?.dispatchEvent(new Event('input', { bubbles: true }))
}

function handleChosen(event) {
  addFiles([...event.target.files])
  event.target.value = '' // lets the seller pick the same file again
}

// Only react to files dragged in from the computer (not to a preview being moved).
function handleDragOverBox(event) {
  isDraggingFiles.value = !isFull.value && event.dataTransfer.types.includes('Files')
}

function handleDropOnBox(event) {
  isDraggingFiles.value = false
  if (!isFull.value) addFiles([...event.dataTransfer.files])
}

function move(from, to) {
  const list = [...previews.value]
  const [preview] = list.splice(from, 1)
  list.splice(to, 0, preview)
  setPreviews(list)
}

function handleDropOnPhoto(index) {
  if (draggedIndex.value !== null) move(draggedIndex.value, index)
  draggedIndex.value = null
}

function remove(index) {
  freePreview(previews.value[index])
  setPreviews(previews.value.filter((_, i) => i !== index))
}

onBeforeUnmount(() => previews.value.forEach(freePreview))
</script>

<template>
  <section class="photo-picker">
    <div class="title-row">
      <span class="form-label">{{ t('Photos') }}</span>
      <span class="photo-picker__count">{{ previews.length }}/{{ MAX_PHOTOS }}</span>
    </div>

    <button
      type="button"
      class="photo-picker__box"
      :class="{ 'photo-picker__box--active': isDraggingFiles }"
      :disabled="isFull || isPreparing"
      @click="fileInput.click()"
      @dragenter.prevent="handleDragOverBox"
      @dragover.prevent="handleDragOverBox"
      @dragleave="isDraggingFiles = false"
      @drop.prevent="handleDropOnBox"
    >
      <ImagePlus :size="26" />
      <strong v-if="isPreparing">{{ t('Preparing your photos...') }}</strong>
      <strong v-else>
        {{ isFull ? t('Photo limit reached') : t('Drag photos here, or click to choose') }}
      </strong>
      <span>{{ t('JPG, PNG or WebP, up to {maxPhotos} photos', { maxPhotos: MAX_PHOTOS }) }}</span>
    </button>
    <input
      ref="fileInput"
      type="file"
      hidden
      :accept="ALLOWED_PHOTO_TYPES.join(',')"
      multiple
      @change="handleChosen"
    />

    <!-- Invisible field so a "required" photo picker takes part in the form's normal checks
         (and the form waits until every chosen photo is ready). -->
    <input
      v-if="required"
      ref="requiredField"
      class="validator-input"
      tabindex="-1"
      aria-hidden="true"
      :value="previews.length && !isPreparing ? 'has photos' : ''"
      required
      :data-required-message="
        isPreparing
          ? t('Your photos are almost ready. Please try again in a moment.')
          : t('Please add at least one photo.')
      "
    />

    <ol v-if="previews.length" class="photo-picker__photos">
      <li
        v-for="(preview, index) in previews"
        :key="preview.url"
        class="photo-picker__photo"
        :class="{ 'photo-picker__photo--dragged': draggedIndex === index }"
        draggable="true"
        @dragstart="draggedIndex = index"
        @dragend="draggedIndex = null"
        @dragover.prevent
        @drop.prevent="handleDropOnPhoto(index)"
      >
        <img :src="preview.url" :alt="t('Photo {number}', { number: index + 1 })" />
        <span v-if="index === 0" class="photo-picker__label photo-picker__label--cover">
          <Star :size="12" /> {{ t('Cover') }}
        </span>
        <button
          v-else
          type="button"
          class="photo-picker__label photo-picker__label--button"
          @click="move(index, 0)"
        >
          {{ t('Set as cover') }}
        </button>
        <button
          v-if="index > 0"
          type="button"
          class="photo-picker__button photo-picker__button--earlier"
          :aria-label="t('Move photo {number} earlier', { number: index + 1 })"
          @click="move(index, index - 1)"
        >
          <ChevronLeft :size="15" />
        </button>
        <button
          type="button"
          class="photo-picker__button photo-picker__button--remove"
          :aria-label="t('Remove photo {number}', { number: index + 1 })"
          @click="remove(index)"
        >
          <X :size="14" />
        </button>
      </li>
    </ol>
    <p v-if="previews.length > 1" class="form-hint">
      {{ t('Drag the photos, or tap their arrows, to change the order.') }}
    </p>
    <p v-if="errorMessage" class="form-message form-message--error">{{ errorMessage }}</p>
  </section>
</template>

<style scoped>
.photo-picker {
  position: relative;
  display: grid;
  gap: var(--space-2);
}

.photo-picker__count {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-muted);
}

/* ---------- The drop box ---------- */
.photo-picker__box {
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 28px 16px;
  border: 1px dashed color-mix(in srgb, var(--color-text) 35%, var(--color-border));
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
  transition:
    border-color 0.15s,
    background-color 0.15s;
}

.photo-picker__box svg,
.photo-picker__box strong {
  color: var(--color-text);
}

.photo-picker__box strong {
  font-size: 15px;
  font-weight: 600;
}

.photo-picker__box:hover:not(:disabled),
.photo-picker__box--active {
  border-color: var(--color-text);
  background: var(--color-surface-alt);
}

.photo-picker__box:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.photo-picker:has(> .validator-input[aria-invalid='true']) .photo-picker__box {
  border-color: var(--color-accent);
}

/* ---------- The previews ---------- */
.photo-picker__photos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.photo-picker__photo {
  position: relative;
  aspect-ratio: 4 / 3;
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: grab;
  transition:
    opacity 0.15s,
    transform 0.15s;
}

.photo-picker__photo--dragged {
  opacity: 0.4;
  transform: scale(0.96);
}

.photo-picker__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}

.photo-picker__label {
  position: absolute;
  left: 6px;
  bottom: 6px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border: 0;
  border-radius: var(--radius-sm);
  font-family: inherit;
  font-size: 12px;
}

.photo-picker__label--cover {
  background: var(--color-action);
  color: var(--color-on-action);
}

.photo-picker__label--button {
  background: rgba(0, 0, 0, 0.65);
  color: #fff;
  cursor: pointer;
}

.photo-picker__label--button:hover {
  background: rgba(0, 0, 0, 0.85);
}

.photo-picker__button {
  position: absolute;
  top: 6px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: var(--radius-sm);
  background: rgba(0, 0, 0, 0.65);
  color: #fff;
  cursor: pointer;
}

.photo-picker__button--earlier {
  left: 6px;
}

.photo-picker__button--remove {
  right: 6px;
}

.photo-picker__button:hover {
  background: #000;
}
</style>

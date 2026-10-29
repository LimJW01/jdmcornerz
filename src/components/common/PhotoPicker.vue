<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { ImagePlus, Star, X } from 'lucide-vue-next'
import { ALLOWED_PHOTO_TYPES, MAX_PHOTOS, MAX_PHOTO_BYTES } from '@/constants/photos'

// Lets a seller add photos before posting: drag them onto the box (or click to choose),
// see previews, drag previews to change the order, pick the cover photo, and remove photos.
//   <PhotoPicker v-model="files" required />
//   files: the chosen File objects, in order (the first one is the cover)
//   required: the form will not submit without at least one photo
defineProps({
  required: { type: Boolean, default: false },
})

const files = defineModel({ type: Array, required: true })

const photos = ref([]) // [{ file, url }] in the same order as `files`; url is a local preview
const errorMessage = ref('')
const fileInput = ref(null)
const isDraggingFiles = ref(false) // files from the computer are over the drop box
const draggedIndex = ref(null) // the preview being dragged to a new place

const isFull = computed(() => photos.value.length >= MAX_PHOTOS)

function setPhotos(list) {
  photos.value = list
  files.value = list.map((photo) => photo.file)
}

function addFiles(chosenFiles) {
  errorMessage.value = ''
  const added = []
  for (const file of chosenFiles) {
    if (photos.value.length + added.length >= MAX_PHOTOS) {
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
    added.push({ file, url: URL.createObjectURL(file) })
  }
  setPhotos([...photos.value, ...added])
}

function handleChosen(event) {
  addFiles(event.target.files)
  event.target.value = '' // lets the seller pick the same file again
}

// Only react to files dragged in from the computer (not to a preview being moved).
function handleDragOverBox(event) {
  isDraggingFiles.value = !isFull.value && event.dataTransfer.types.includes('Files')
}

function handleDropOnBox(event) {
  isDraggingFiles.value = false
  if (!isFull.value) addFiles(event.dataTransfer.files)
}

function move(from, to) {
  const list = [...photos.value]
  const [photo] = list.splice(from, 1)
  list.splice(to, 0, photo)
  setPhotos(list)
}

function handleDropOnPhoto(index) {
  if (draggedIndex.value !== null) move(draggedIndex.value, index)
  draggedIndex.value = null
}

function remove(index) {
  URL.revokeObjectURL(photos.value[index].url)
  setPhotos(photos.value.filter((_, i) => i !== index))
}

onBeforeUnmount(() => photos.value.forEach((photo) => URL.revokeObjectURL(photo.url)))
</script>

<template>
  <section class="photo-picker">
    <div class="title-row">
      <span class="form-label">Photos</span>
      <span class="photo-picker__count">{{ photos.length }}/{{ MAX_PHOTOS }}</span>
    </div>

    <button
      type="button"
      class="photo-picker__box"
      :class="{ 'photo-picker__box--active': isDraggingFiles }"
      :disabled="isFull"
      @click="fileInput.click()"
      @dragenter.prevent="handleDragOverBox"
      @dragover.prevent="handleDragOverBox"
      @dragleave="isDraggingFiles = false"
      @drop.prevent="handleDropOnBox"
    >
      <ImagePlus :size="26" />
      <strong>{{ isFull ? 'Photo limit reached' : 'Drag photos here, or click to choose' }}</strong>
      <span>JPG, PNG or WebP, up to 5 MB each</span>
    </button>
    <input
      ref="fileInput"
      type="file"
      hidden
      :accept="ALLOWED_PHOTO_TYPES.join(',')"
      multiple
      @change="handleChosen"
    />

    <!-- Invisible field so a "required" photo picker takes part in the form's normal checks. -->
    <input
      v-if="required"
      class="validator-input"
      tabindex="-1"
      aria-hidden="true"
      :value="photos.length ? 'has photos' : ''"
      required
      data-required-message="Please add at least one photo."
    />

    <ol v-if="photos.length" class="photo-picker__photos">
      <li
        v-for="(photo, index) in photos"
        :key="photo.url"
        class="photo-picker__photo"
        :class="{ 'photo-picker__photo--dragged': draggedIndex === index }"
        draggable="true"
        @dragstart="draggedIndex = index"
        @dragend="draggedIndex = null"
        @dragover.prevent
        @drop.prevent="handleDropOnPhoto(index)"
      >
        <img :src="photo.url" :alt="`Photo ${index + 1}`" />
        <span v-if="index === 0" class="photo-picker__label photo-picker__label--cover">
          <Star :size="12" /> Cover
        </span>
        <button
          v-else
          type="button"
          class="photo-picker__label photo-picker__label--button"
          @click="move(index, 0)"
        >
          Set as cover
        </button>
        <button
          type="button"
          class="photo-picker__remove"
          :aria-label="`Remove photo ${index + 1}`"
          @click="remove(index)"
        >
          <X :size="14" />
        </button>
      </li>
    </ol>
    <p v-if="photos.length > 1" class="form-hint">Drag the photos to change their order.</p>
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
  padding: 22px 16px;
  border: 1.5px dashed var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
  transition:
    border-color 0.15s,
    background-color 0.15s;
}

.photo-picker__box svg {
  color: var(--color-accent);
}

.photo-picker__box strong {
  color: var(--color-text);
  font-size: 14px;
}

.photo-picker__box:hover:not(:disabled),
.photo-picker__box--active {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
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
  border-radius: var(--radius-pill);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
}

.photo-picker__label--cover {
  background: var(--gradient-brand);
  color: #fff;
}

.photo-picker__label--button {
  background: rgba(0, 0, 0, 0.65);
  color: #fff;
  cursor: pointer;
}

.photo-picker__label--button:hover {
  background: rgba(0, 0, 0, 0.85);
}

.photo-picker__remove {
  position: absolute;
  top: 6px;
  right: 6px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.65);
  color: #fff;
  cursor: pointer;
}

.photo-picker__remove:hover {
  background: var(--color-accent);
}
</style>

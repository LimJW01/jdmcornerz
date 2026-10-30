<script setup>
import { computed, ref } from 'vue'
import { ChevronLeft, ChevronRight, ImageOff, Maximize2, X } from 'lucide-vue-next'
import { getPhotoUrl } from '@backend/shared/photoService'

// A big photo with arrows and a "2 / 5" counter, and small thumbnails underneath.
// Clicking the big photo opens it full screen, where the arrow keys (or swiping on a phone)
// move between photos and Escape closes it.
// `bucket` says where the photos are stored (PHOTO_BUCKETS in backend/shared/storageBuckets.js).
const props = defineProps({
  bucket: { type: String, required: true },
  photoPaths: { type: Array, required: true },
  title: { type: String, required: true },
})

const SWIPE_DISTANCE = 40 // pixels a finger must move to count as a swipe

const selectedIndex = ref(0)
const fullScreen = ref(null)
const urls = computed(() => props.photoPaths.map((path) => getPhotoUrl(props.bucket, path)))
const counter = computed(() => `${selectedIndex.value + 1} / ${urls.value.length}`)

// Moves forward (1) or back (-1), going round from the last photo to the first.
function step(direction) {
  const count = urls.value.length
  selectedIndex.value = (selectedIndex.value + direction + count) % count
}

function handleKeydown(event) {
  if (event.key === 'ArrowRight') step(1)
  if (event.key === 'ArrowLeft') step(-1)
}

let swipeStartX = null

function handleSwipeEnd(event) {
  const distance = event.changedTouches[0].clientX - swipeStartX
  if (Math.abs(distance) > SWIPE_DISTANCE) step(distance < 0 ? 1 : -1)
  swipeStartX = null
}
</script>

<template>
  <div v-if="urls.length" class="gallery">
    <div
      class="gallery__stage"
      @touchstart.passive="swipeStartX = $event.touches[0].clientX"
      @touchend="handleSwipeEnd"
    >
      <button
        type="button"
        class="gallery__open"
        aria-label="Open photo full screen"
        @click="fullScreen.showModal()"
      >
        <img class="gallery__main" :src="urls[selectedIndex]" :alt="title" />
        <span class="gallery__expand"><Maximize2 :size="15" /></span>
      </button>
      <template v-if="urls.length > 1">
        <button
          type="button"
          class="gallery__arrow gallery__arrow--prev"
          aria-label="Previous photo"
          @click="step(-1)"
        >
          <ChevronLeft :size="20" />
        </button>
        <button
          type="button"
          class="gallery__arrow gallery__arrow--next"
          aria-label="Next photo"
          @click="step(1)"
        >
          <ChevronRight :size="20" />
        </button>
        <span class="gallery__counter">{{ counter }}</span>
      </template>
    </div>

    <div v-if="urls.length > 1" class="gallery__thumbs">
      <button
        v-for="(url, index) in urls"
        :key="url"
        type="button"
        class="gallery__thumb"
        :class="{ 'gallery__thumb--active': index === selectedIndex }"
        :aria-label="`Show photo ${index + 1}`"
        @click="selectedIndex = index"
      >
        <img :src="url" alt="" loading="lazy" />
      </button>
    </div>

    <!-- Full screen: the browser's <dialog> closes on Escape and keeps the keyboard inside -->
    <dialog
      ref="fullScreen"
      class="gallery__full"
      :aria-label="`${title}, photo ${counter}`"
      @keydown="handleKeydown"
      @click.self="fullScreen.close()"
      @touchstart.passive="swipeStartX = $event.touches[0].clientX"
      @touchend="handleSwipeEnd"
    >
      <img :src="urls[selectedIndex]" :alt="title" />
      <button
        type="button"
        class="gallery__arrow gallery__full-close"
        aria-label="Close"
        @click="fullScreen.close()"
      >
        <X :size="20" />
      </button>
      <template v-if="urls.length > 1">
        <button
          type="button"
          class="gallery__arrow gallery__arrow--prev"
          aria-label="Previous photo"
          @click="step(-1)"
        >
          <ChevronLeft :size="22" />
        </button>
        <button
          type="button"
          class="gallery__arrow gallery__arrow--next"
          aria-label="Next photo"
          @click="step(1)"
        >
          <ChevronRight :size="22" />
        </button>
        <span class="gallery__counter">{{ counter }}</span>
      </template>
    </dialog>
  </div>
  <!-- no photos yet: the page can show its own cover here (e.g. the chassis code) -->
  <div v-else class="gallery__empty card-photo">
    <slot name="empty">
      <span class="gallery__no-photos"><ImageOff :size="28" /> No photos</span>
    </slot>
  </div>
</template>

<style scoped>
/* ---------- The big photo ---------- */
.gallery__stage {
  position: relative;
}

.gallery__open {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: var(--radius-lg);
  background: none;
  overflow: hidden;
  cursor: zoom-in;
}

.gallery__main {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  background: var(--color-surface-alt);
  transition: transform 0.3s ease;
}

.gallery__open:hover .gallery__main {
  transform: scale(1.02);
}

.gallery__expand {
  position: absolute;
  top: 10px;
  right: 10px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  opacity: 0;
  transition: opacity 0.2s;
}

.gallery__open:hover .gallery__expand,
.gallery__open:focus-visible .gallery__expand {
  opacity: 1;
}

/* round dark buttons on top of a photo: arrows and the close button */
.gallery__arrow {
  position: absolute;
  top: 50%;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  cursor: pointer;
  transform: translateY(-50%);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
  transition: background-color 0.15s;
}

.gallery__arrow:hover {
  background: var(--color-accent);
}

.gallery__arrow--prev {
  left: 10px;
}

.gallery__arrow--next {
  right: 10px;
}

.gallery__counter {
  position: absolute;
  bottom: 10px;
  left: 50%;
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  transform: translateX(-50%);
}

/* ---------- Thumbnails ---------- */
.gallery__thumbs {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.gallery__thumb {
  padding: 0;
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
  background: none;
  aspect-ratio: 1;
  opacity: 0.7;
  transition: opacity 0.15s;
}

.gallery__thumb:hover,
.gallery__thumb--active {
  opacity: 1;
}

.gallery__thumb--active {
  border-color: var(--color-accent);
}

.gallery__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* ---------- Full screen ---------- */
.gallery__full {
  width: 100vw;
  max-width: 100vw;
  height: 100dvh;
  max-height: 100dvh;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
}

.gallery__full::backdrop {
  background: rgba(5, 6, 12, 0.92);
}

.gallery__full[open] {
  display: grid;
  place-items: center;
  animation: picker-pop 0.18s ease-out;
}

.gallery__full img {
  max-width: calc(100vw - 32px);
  max-height: calc(100dvh - 96px);
  object-fit: contain;
  border-radius: var(--radius-md);
}

.gallery__full-close {
  top: 30px;
  right: 16px;
}

.gallery__full .gallery__arrow--prev {
  left: 16px;
}

.gallery__full .gallery__arrow--next {
  right: 16px;
}

.gallery__full .gallery__counter {
  bottom: 20px;
}

.gallery__empty {
  border-radius: var(--radius-lg);
}

.gallery__no-photos {
  display: grid;
  place-items: center;
  align-content: center;
  gap: 6px;
  height: 100%;
}
</style>

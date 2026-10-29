<script setup>
import { ImageOff } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { getPhotoUrl } from '@/services/photoService'

// A big photo with small thumbnails underneath. Click a thumbnail to switch photos.
// `bucket` says where the photos are stored (PHOTO_BUCKETS in constants/photos.js).
const props = defineProps({
  bucket: { type: String, required: true },
  photoPaths: { type: Array, required: true },
  title: { type: String, required: true },
})

const selectedIndex = ref(0)
const urls = computed(() => props.photoPaths.map((path) => getPhotoUrl(props.bucket, path)))
</script>

<template>
  <div v-if="urls.length" class="gallery">
    <img class="gallery__main" :src="urls[selectedIndex]" :alt="title" />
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
  </div>
  <div v-else class="gallery__empty"><ImageOff :size="28" /> No photos</div>
</template>

<style scoped>
.gallery__main {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: var(--radius-lg);
  background: var(--color-surface-alt);
  display: block;
}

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

.gallery__empty {
  display: grid;
  place-items: center;
  align-content: center;
  gap: 6px;
  aspect-ratio: 4 / 3;
  border-radius: var(--radius-lg);
  background: var(--color-surface-alt);
  color: var(--color-text-muted);
}
</style>

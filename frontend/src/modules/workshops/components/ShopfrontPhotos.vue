<script setup>
import PhotoPicker from '@/shared/components/PhotoPicker.vue'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { t } from '@/shared/composables/useLanguage'

// The photos of a workshop, the front of the shop first. Used when applying and when editing its page.
//   <ShopfrontPhotos v-model="photos" />
const photos = defineModel({ type: Array, required: true }) // see PhotoPicker.vue
</script>

<template>
  <div class="form-stack">
    <p class="form-hint">
      {{
        t(
          'Put the front of your shop first, taken from outside with the whole signboard in view. It is the photo on your card. You can add the inside and your work after it.',
        )
      }}
    </p>
    <PhotoPicker v-model="photos" :bucket="PHOTO_BUCKETS.workshops" required />
  </div>
</template>

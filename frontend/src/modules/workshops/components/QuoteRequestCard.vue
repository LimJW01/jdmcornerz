<script setup>
import { computed } from 'vue'
import { Clock, MapPin } from 'lucide-vue-next'
import PhotoGallery from '@/shared/components/PhotoGallery.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import { hasExpired } from '@/modules/workshops/constants/quotes'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { formatDate, formatTimeAgo } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// A job someone wants a price for: the car, what it needs and its photos. The slot is what can be
// done with it: the quotes to choose from (owner) or the workshop's own quote.
const props = defineProps({
  request: { type: Object, required: true },
  status: { type: Object, default: null }, // { label, tone }, see constants/quotes.js
})

const deadline = computed(() => {
  if (props.request.status !== 'open') return ''
  return hasExpired(props.request)
    ? t('No longer taking quotes')
    : t('Takes quotes until {date}', { date: formatDate(props.request.expiresAt) })
})
</script>

<template>
  <article class="quote-request surface-card panel">
    <div class="quote-request__job">
      <div class="quote-request__words">
        <StatusBadge v-if="status" v-bind="status" />
        <h3>{{ request.carName }}</h3>
        <p class="quote-request__meta">
          <span>{{ request.brand }}</span>
          <span><MapPin :size="13" /> {{ t(request.state) }}</span>
          <span><Clock :size="13" /> {{ formatTimeAgo(request.createdAt) }}</span>
          <span v-if="deadline">{{ deadline }}</span>
        </p>
        <p class="seller-text">{{ request.problem }}</p>
      </div>
      <PhotoGallery
        v-if="request.photoPaths.length"
        :bucket="PHOTO_BUCKETS.cars"
        :photo-paths="request.photoPaths"
        :title="request.carName"
        class="quote-request__photos"
      />
    </div>
    <slot />
  </article>
</template>

<style scoped>
.quote-request {
  display: grid;
  gap: var(--space-4);
}

.quote-request + .quote-request {
  margin-top: var(--space-4);
}

.quote-request__job {
  display: flex;
  justify-content: space-between;
  gap: var(--space-6);
}

.quote-request__words {
  min-width: 0;
  overflow-wrap: anywhere;
}

.quote-request h3 {
  margin: var(--space-1) 0;
  font-size: 20px;
}

.quote-request__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin: 0 0 var(--space-3);
  color: var(--color-text-muted);
  font-size: 13px;
}

.quote-request__meta span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.quote-request .seller-text {
  max-width: 64ch;
}

.quote-request__photos {
  flex: 0 0 240px;
}

@media (max-width: 640px) {
  .quote-request__job {
    flex-direction: column;
    gap: var(--space-4);
  }

  .quote-request__photos {
    flex-basis: auto;
  }
}
</style>

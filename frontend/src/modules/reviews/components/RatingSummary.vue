<script setup>
import StarRating from '@/modules/reviews/components/StarRating.vue'
import { formatReviewCount } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// One line that sums up a workshop's reviews: ★★★★☆ 4.4 (32 reviews), or "No reviews yet".
defineProps({
  rating: { type: Number, required: true },
  count: { type: Number, required: true },
})
</script>

<template>
  <span v-if="count > 0" class="rating-summary">
    <StarRating :value="rating" />
    <strong>{{ rating.toFixed(1) }}</strong>
    <span>({{ formatReviewCount(count) }})</span>
  </span>
  <span v-else>{{ t('No reviews yet') }}</span>
</template>

<style scoped>
.rating-summary {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
}

.rating-summary strong {
  color: var(--color-text);
}
</style>

<script setup>
import { BadgeCheck } from 'lucide-vue-next'
import StarRating from '@/components/reviews/StarRating.vue'
import { formatDate } from '@/utils/format'

defineProps({
  reviews: { type: Array, required: true },
})
</script>

<template>
  <ul class="review-list">
    <li v-for="review in reviews" :key="review.id" class="review-list__item">
      <div class="review-list__top">
        <strong>{{ review.reviewerName }}</strong>
        <StarRating :value="review.rating" />
        <span class="review-list__verified"><BadgeCheck :size="14" /> Verified customer</span>
      </div>
      <p v-if="review.comment" class="review-list__comment">{{ review.comment }}</p>
      <small class="review-list__date">{{ formatDate(review.createdAt.slice(0, 10)) }}</small>
    </li>
  </ul>
</template>

<style scoped>
.review-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--space-3);
}

.review-list__item {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: 14px;
}

.review-list__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
}

.review-list__verified {
  color: var(--color-success);
  font-size: 12px;
  font-weight: 700;
}

.review-list__comment {
  margin: var(--space-2) 0;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.review-list__date {
  color: var(--color-text-muted);
}
</style>

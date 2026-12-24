<script setup>
import { BadgeCheck, Quote } from 'lucide-vue-next'
import StarRating from '@/modules/reviews/components/StarRating.vue'
import { RATING_WORDS } from '@/modules/reviews/constants/reviews'
import { formatDate, toInitials } from '@/shared/utils/format'

// The list of verified reviews on a workshop, rental car, service or listing page.

defineProps({
  reviews: { type: Array, required: true },
})
</script>

<template>
  <ul class="review-list">
    <li
      v-for="(review, index) in reviews"
      :key="review.id"
      class="review-list__item surface-card"
      :style="{ animationDelay: `${Math.min(index, 6) * 60}ms` }"
    >
      <div class="review-list__top">
        <span class="review-list__avatar" aria-hidden="true">{{
          toInitials(review.reviewerName) || '?'
        }}</span>
        <span class="review-list__who">
          <strong>{{ review.reviewerName }}</strong>
          <span class="review-list__verified"><BadgeCheck :size="13" /> Verified</span>
        </span>
        <span class="review-list__score">
          <StarRating :value="review.rating" />
          <small>{{ RATING_WORDS[review.rating - 1] }}</small>
        </span>
      </div>
      <p v-if="review.comment" class="review-list__comment">
        <Quote :size="16" class="review-list__quote" />{{ review.comment }}
      </p>
      <small class="review-list__date">{{ formatDate(review.createdAt) }}</small>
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
  padding: 16px;
  animation: fade-up 0.4s ease-out backwards;
}

.review-list__top {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.review-list__avatar {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--color-accent) 14%, var(--color-surface-alt));
  color: var(--color-accent);
  font-size: 13px;
  font-weight: 800;
}

.review-list__who {
  display: grid;
  flex: 1;
  min-width: 0;
}

.review-list__verified {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--color-success);
  font-size: 12px;
  font-weight: 700;
}

.review-list__score {
  display: grid;
  justify-items: end;
}

.review-list__score small {
  font-size: 12px;
  font-weight: 700;
  color: var(--color-amber);
}

.review-list__comment {
  position: relative;
  margin: var(--space-3) 0 var(--space-2);
  padding-left: 26px;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.review-list__quote {
  position: absolute;
  top: 2px;
  left: 0;
  color: color-mix(in srgb, var(--color-accent) 50%, transparent);
}

.review-list__date {
  color: var(--color-text-muted);
}
</style>

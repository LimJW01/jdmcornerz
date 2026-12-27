<script setup>
import { computed } from 'vue'
import { BadgeCheck, MessageSquareText } from 'lucide-vue-next'
import EmptyState from '@/shared/components/EmptyState.vue'
import ReviewList from '@/modules/reviews/components/ReviewList.vue'
import StarRating from '@/modules/reviews/components/StarRating.vue'
import { RATING_WORDS, VERIFIED_REVIEW_NOTES } from '@/modules/reviews/constants/reviews'
import { formatReviewCount } from '@/shared/utils/format'
import { t } from '@/shared/composables/useLanguage'

// The reviews section of a workshop, service or listing page: the average score,
// a bar for each number of stars, who may review, and the reviews themselves.
const props = defineProps({
  reviews: { type: Array, required: true },
  kind: { type: String, required: true }, // see modules/reviews/constants/reviews.js
  title: { type: String, default: () => t('Reviews') },
  emptyText: { type: String, default: () => t('Be the first to leave a review.') },
})

const average = computed(
  () => props.reviews.reduce((sum, review) => sum + review.rating, 0) / props.reviews.length,
)

// How many reviews gave 5, 4, 3, 2 and 1 stars, for the bar chart.
const breakdown = computed(() =>
  [5, 4, 3, 2, 1].map((stars) => {
    const count = props.reviews.filter((review) => review.rating === stars).length
    return { stars, count, share: count / props.reviews.length }
  }),
)
</script>

<template>
  <section class="reviews-panel">
    <h2 class="section-title">{{ title }}</h2>

    <div v-if="reviews.length" class="surface-card panel reviews-panel__summary">
      <div class="reviews-panel__score">
        <strong>{{ average.toFixed(1) }}</strong>
        <StarRating :value="average" />
        <span class="reviews-panel__word">{{ t(RATING_WORDS[Math.round(average) - 1]) }}</span>
        <span>{{ formatReviewCount(reviews.length) }}</span>
      </div>
      <ul class="reviews-panel__bars">
        <li v-for="(row, index) in breakdown" :key="row.stars">
          <span>{{ row.stars }}★</span>
          <span class="reviews-panel__track">
            <span
              class="reviews-panel__fill"
              :style="{ width: `${row.share * 100}%`, animationDelay: `${index * 70}ms` }"
            />
          </span>
          <span>{{ row.count }}</span>
        </li>
      </ul>
    </div>

    <p class="reviews-panel__note"><BadgeCheck :size="15" /> {{ VERIFIED_REVIEW_NOTES[kind] }}</p>

    <ReviewList v-if="reviews.length" :reviews="reviews" />
    <EmptyState v-else :icon="MessageSquareText" :title="t('No reviews yet')">
      {{ emptyText }}
    </EmptyState>
  </section>
</template>

<style scoped>
.reviews-panel__summary {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: var(--space-6);
  align-items: center;
  margin-bottom: var(--space-3);
}

.reviews-panel__score {
  display: grid;
  justify-items: center;
  gap: 4px;
  text-align: center;
  font-size: 13px;
  color: var(--color-text-muted);
}

.reviews-panel__score strong {
  font-family: var(--font-display);
  font-size: 40px;
  line-height: 1.1;
  font-weight: 400;
  letter-spacing: -0.03em;
  color: var(--color-text);
}

.reviews-panel__word {
  color: var(--color-text);
}

.reviews-panel__bars {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 7px;
  font-size: 13px;
  color: var(--color-text-muted);
}

.reviews-panel__bars li {
  display: grid;
  grid-template-columns: 28px 1fr 24px;
  align-items: center;
  gap: var(--space-2);
}

.reviews-panel__track {
  height: 4px;
  border-radius: var(--radius-pill);
  background: var(--color-surface-alt);
  overflow: hidden;
}

.reviews-panel__fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--color-text);
  transform-origin: left;
  animation: reviews-panel-grow 0.7s ease-out backwards;
}

@keyframes reviews-panel-grow {
  from {
    transform: scaleX(0);
  }
}

.reviews-panel__note {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 var(--space-3);
  font-size: 13px;
  color: var(--color-text-muted);
}

.reviews-panel__note svg {
  color: var(--color-success);
}

@media (max-width: 560px) {
  .reviews-panel__summary {
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }
}
</style>

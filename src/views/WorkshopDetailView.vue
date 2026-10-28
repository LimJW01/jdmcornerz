<script setup>
import { RouterLink, useRoute } from 'vue-router'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ReviewList from '@/components/reviews/ReviewList.vue'
import StarRating from '@/components/reviews/StarRating.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { fetchWorkshopReviews } from '@/services/reviewService'
import { fetchWorkshopById } from '@/services/workshopService'

const route = useRoute()

const {
  data: workshop,
  loading,
  error,
} = useAsyncData(() => fetchWorkshopById(route.params.id), null)
const { data: reviews } = useAsyncData(() => fetchWorkshopReviews(route.params.id))
</script>

<template>
  <section>
    <p class="back-link"><RouterLink :to="{ name: 'workshops' }">← All workshops</RouterLink></p>

    <EmptyState v-if="loading">Loading...</EmptyState>
    <EmptyState v-else-if="error">Could not load this workshop. Please try again later.</EmptyState>
    <EmptyState v-else-if="!workshop">Workshop not found.</EmptyState>

    <template v-else>
      <h1>{{ workshop.name }}</h1>
      <p class="page-subtitle">
        📍 {{ workshop.area }}, {{ workshop.state }}
        <template v-if="workshop.verified">
          · <span class="verified">✔ Verified workshop</span></template
        >
      </p>
      <p>{{ workshop.description }}</p>
      <BaseTag v-for="brand in workshop.brands" :key="brand" tone="blue">{{ brand }}</BaseTag>
      <BaseTag v-for="specialty in workshop.specialties" :key="specialty" tone="teal">
        🔧 {{ specialty }}
      </BaseTag>
      <div>
        <BaseButton :to="{ name: 'book-workshop', params: { id: workshop.id } }">
          Book appointment
        </BaseButton>
      </div>

      <h2>Reviews</h2>
      <p v-if="workshop.reviewCount > 0" class="rating-summary">
        <StarRating :value="workshop.rating" /> {{ workshop.rating.toFixed(1) }} out of 5 ·
        {{ workshop.reviewCount }} {{ workshop.reviewCount === 1 ? 'review' : 'reviews' }}
      </p>
      <p class="page-subtitle">Only customers with a completed booking can leave a review.</p>

      <ReviewList v-if="reviews.length" :reviews="reviews" />
      <EmptyState v-else>No reviews yet.</EmptyState>
    </template>
  </section>
</template>

<style scoped>
.back-link {
  margin: 0 0 var(--space-3);
  font-size: 14px;
}

.verified {
  color: var(--color-success);
  font-weight: 700;
}

h2 {
  margin: var(--space-6) 0 var(--space-2);
  font-size: 20px;
}

.rating-summary {
  margin: 0 0 var(--space-2);
}
</style>

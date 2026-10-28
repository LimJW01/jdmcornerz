<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck,
  CircleCheck,
  MapPin,
  MessageSquareText,
  TriangleAlert,
  Wrench,
} from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import CardMedia from '@/components/common/CardMedia.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ReviewList from '@/components/reviews/ReviewList.vue'
import StarRating from '@/components/reviews/StarRating.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { fetchWorkshopReviews } from '@/services/reviewService'
import { fetchWorkshopById } from '@/services/workshopService'
import { toInitials } from '@/utils/format'

const route = useRoute()

const {
  data: workshop,
  loading,
  error,
} = useAsyncData(() => fetchWorkshopById(route.params.id), null)
const { data: reviews } = useAsyncData(() => fetchWorkshopReviews(route.params.id))

const bookRoute = computed(() => ({ name: 'book-workshop', params: { id: route.params.id } }))

// How many reviews gave 5, 4, 3, 2 and 1 stars, for the little bar chart.
const breakdown = computed(() =>
  [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.value.filter((review) => review.rating === stars).length
    return { stars, count, share: reviews.value.length ? count / reviews.value.length : 0 }
  }),
)

const HOW_IT_WORKS = [
  'Pick a date and tell the workshop what your car needs.',
  'The workshop confirms, or suggests another time.',
  'After the service, leave a verified review.',
]
</script>

<template>
  <section class="workshop-page">
    <RouterLink :to="{ name: 'workshops' }" class="back-link">
      <ArrowLeft :size="16" /> All workshops
    </RouterLink>

    <EmptyState v-if="loading" loading>Loading...</EmptyState>
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load this workshop. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!workshop">
      This workshop does not exist.
      <RouterLink :to="{ name: 'workshops' }">See all workshops</RouterLink>
    </EmptyState>

    <template v-else>
      <!-- Header card -->
      <article class="workshop-hero">
        <CardMedia
          class="workshop-hero__banner"
          :tone="workshop.id"
          :icon="Wrench"
          :monogram="toInitials(workshop.name)"
          :badge="workshop.verified ? 'Verified workshop' : ''"
          :badge-icon="BadgeCheck"
        />
        <div class="workshop-hero__body">
          <h1>{{ workshop.name }}</h1>
          <div class="workshop-hero__meta">
            <span><MapPin :size="16" /> {{ workshop.area }}, {{ workshop.state }}</span>
            <span v-if="workshop.reviewCount > 0" class="workshop-hero__rating">
              <StarRating :value="workshop.rating" />
              <strong>{{ workshop.rating.toFixed(1) }}</strong>
              ({{ workshop.reviewCount }} {{ workshop.reviewCount === 1 ? 'review' : 'reviews' }})
            </span>
            <span v-else>No reviews yet</span>
          </div>
          <p class="workshop-hero__description">{{ workshop.description }}</p>
        </div>
      </article>

      <div class="workshop-layout">
        <div class="workshop-main">
          <!-- What they work on -->
          <section class="panel">
            <h2 class="section-title">What they work on</h2>
            <div class="panel__row">
              <span class="panel__label">Car brands</span>
              <div>
                <BaseTag v-for="brand in workshop.brands" :key="brand" tone="blue">
                  {{ brand }}
                </BaseTag>
              </div>
            </div>
            <div class="panel__row">
              <span class="panel__label">Specialties</span>
              <div>
                <BaseTag v-for="specialty in workshop.specialties" :key="specialty" tone="teal">
                  {{ specialty }}
                </BaseTag>
              </div>
            </div>
          </section>

          <!-- Reviews -->
          <section>
            <h2 class="section-title">Reviews</h2>

            <div v-if="reviews.length" class="rating-box">
              <div class="rating-box__score">
                <strong>{{ workshop.rating.toFixed(1) }}</strong>
                <StarRating :value="workshop.rating" />
                <span>
                  {{ workshop.reviewCount }}
                  {{ workshop.reviewCount === 1 ? 'review' : 'reviews' }}
                </span>
              </div>
              <ul class="rating-box__bars">
                <li v-for="row in breakdown" :key="row.stars">
                  <span>{{ row.stars }}★</span>
                  <span class="rating-box__track">
                    <span class="rating-box__fill" :style="{ width: `${row.share * 100}%` }" />
                  </span>
                  <span>{{ row.count }}</span>
                </li>
              </ul>
            </div>

            <p class="reviews-note">
              <BadgeCheck :size="15" /> Only customers with a completed booking can leave a review.
            </p>

            <ReviewList v-if="reviews.length" :reviews="reviews" />
            <EmptyState v-else :icon="MessageSquareText" title="No reviews yet">
              Book a service and be the first to review.
            </EmptyState>
          </section>
        </div>

        <!-- Booking panel (stays in view on wide screens) -->
        <aside class="book-panel">
          <h2>Book a service</h2>
          <p class="book-panel__free">Free to book. No payment online.</p>
          <ol class="book-panel__steps">
            <li v-for="step in HOW_IT_WORKS" :key="step"><CircleCheck :size="16" /> {{ step }}</li>
          </ol>
          <BaseButton :to="bookRoute" class="book-panel__button">
            <CalendarCheck :size="17" /> Book appointment
          </BaseButton>
        </aside>
      </div>
    </template>
  </section>
</template>

<style scoped>
.workshop-page {
  display: grid;
  gap: var(--space-6);
  padding-bottom: var(--space-8);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-muted);
  text-decoration: none;
}

.back-link:hover {
  color: var(--color-accent);
}

/* ---------- Header card ---------- */
.workshop-hero {
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  background: var(--color-card);
  box-shadow: var(--shadow-card);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  animation: fade-up 0.45s ease-out backwards;
}

.workshop-hero__banner {
  height: 120px;
  padding: 0 28px;
}

.workshop-hero__banner :deep(.card-media__monogram) {
  min-width: 64px;
  height: 64px;
  font-size: 22px;
}

.workshop-hero__body {
  padding: 22px 28px 26px;
}

.workshop-hero h1 {
  margin: 0 0 var(--space-2);
}

.workshop-hero__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 20px;
  color: var(--color-text-muted);
  font-size: 14px;
}

.workshop-hero__meta > span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.workshop-hero__rating strong {
  color: var(--color-text);
}

.workshop-hero__description {
  margin: var(--space-4) 0 0;
  max-width: 680px;
}

/* ---------- Two columns: details + booking panel ---------- */
.workshop-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: var(--space-6);
  align-items: start;
}

.workshop-main {
  display: grid;
  gap: var(--space-8);
}

.panel {
  padding: 22px 24px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-card);
  box-shadow: var(--shadow-card);
}

.panel .section-title {
  font-size: 18px;
}

.panel__row {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: var(--space-3);
  align-items: baseline;
  padding: var(--space-2) 0;
}

.panel__row + .panel__row {
  border-top: 1px solid var(--color-border);
}

.panel__label {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-muted);
}

/* ---------- Rating summary ---------- */
.rating-box {
  display: grid;
  grid-template-columns: 150px 1fr;
  gap: var(--space-6);
  align-items: center;
  padding: 20px 24px;
  margin-bottom: var(--space-3);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-card);
  box-shadow: var(--shadow-card);
}

.rating-box__score {
  display: grid;
  justify-items: center;
  gap: 4px;
  text-align: center;
  font-size: 13px;
  color: var(--color-text-muted);
}

.rating-box__score strong {
  font-family: var(--font-heading);
  font-size: 40px;
  line-height: 1;
  color: var(--color-text);
}

.rating-box__bars {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 6px;
  font-size: 13px;
  color: var(--color-text-muted);
}

.rating-box__bars li {
  display: grid;
  grid-template-columns: 28px 1fr 24px;
  align-items: center;
  gap: var(--space-2);
}

.rating-box__track {
  height: 8px;
  border-radius: var(--radius-pill);
  background: var(--color-surface-alt);
  overflow: hidden;
}

.rating-box__fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--color-star);
}

.reviews-note {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 var(--space-3);
  font-size: 13px;
  color: var(--color-text-muted);
}

/* ---------- Booking panel ---------- */
.book-panel {
  position: sticky;
  top: 96px;
  padding: 22px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-card);
  box-shadow: var(--shadow-card-hover);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

.book-panel h2 {
  margin: 0;
  font-size: 19px;
}

.book-panel__free {
  margin: 4px 0 var(--space-4);
  font-size: 13px;
  color: var(--color-success);
  font-weight: 600;
}

.book-panel__steps {
  list-style: none;
  margin: 0 0 var(--space-4);
  padding: 0;
  display: grid;
  gap: 10px;
  font-size: 14px;
  color: var(--color-text-muted);
}

.book-panel__steps li {
  display: flex;
  gap: 8px;
}

.book-panel__steps svg {
  margin-top: 2px;
  color: var(--color-success);
}

.book-panel__button {
  width: 100%;
  margin: 0;
  padding: 12px 16px;
  font-size: 15px;
}

@media (max-width: 860px) {
  .workshop-layout {
    grid-template-columns: 1fr;
  }

  /* on phones the booking panel comes right after the header */
  .book-panel {
    position: static;
    order: -1;
  }

  .rating-box {
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .workshop-hero__body {
    padding: 18px 20px 22px;
  }
}
</style>

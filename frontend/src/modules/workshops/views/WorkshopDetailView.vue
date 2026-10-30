<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck,
  CircleCheck,
  MapPin,
  TriangleAlert,
  Wrench,
} from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import RatingSummary from '@/modules/reviews/components/RatingSummary.vue'
import ReviewsPanel from '@/modules/reviews/components/ReviewsPanel.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { fetchReviews } from '@backend/reviews/reviewService'
import { fetchWorkshopById } from '@backend/workshops/workshopService'
import { toInitials } from '@/shared/utils/format'
import { listedByWorkshop } from '@/modules/reviews/utils/listedBy'

const route = useRoute()

const {
  data: workshop,
  loading,
  error,
} = useAsyncData(() => fetchWorkshopById(route.params.id), null)
const { data: reviews } = useAsyncData(() => fetchReviews('workshop', route.params.id))
usePageTitle(() => workshop.value?.name)

const bookRoute = computed(() => ({ name: 'book-workshop', params: { id: route.params.id } }))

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

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load this workshop. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="!workshop">
      This workshop does not exist.
      <RouterLink :to="{ name: 'workshops' }">See all workshops</RouterLink>
    </EmptyState>

    <template v-else>
      <!-- Header card -->
      <article class="workshop-hero glass-card">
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
            <RatingSummary :rating="workshop.rating" :count="workshop.reviewCount" />
          </div>
          <p class="workshop-hero__description">{{ workshop.description }}</p>
          <ListedBy class="workshop-hero__lister" v-bind="listedByWorkshop(workshop)" />
        </div>
      </article>

      <div class="workshop-layout">
        <div class="workshop-main">
          <!-- What they work on -->
          <section class="glass-card panel">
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

          <ReviewsPanel
            kind="workshop"
            :reviews="reviews"
            empty-text="Book a service and be the first to review."
          />
        </div>

        <!-- Booking panel (stays in view on wide screens) -->
        <aside class="glass-card panel book-panel">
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

/* ---------- Header card ---------- */
.workshop-hero {
  border-radius: 20px;
  overflow: hidden;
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

.workshop-hero__description {
  margin: var(--space-4) 0 0;
  max-width: 680px;
}

.workshop-hero__lister {
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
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

/* ---------- Booking panel ---------- */
.book-panel {
  position: sticky;
  top: 96px;
  box-shadow: var(--shadow-card-hover);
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

  .workshop-hero__body {
    padding: 18px 20px 22px;
  }
}
</style>

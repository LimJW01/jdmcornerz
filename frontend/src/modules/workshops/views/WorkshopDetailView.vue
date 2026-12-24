<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  ArrowLeft,
  CalendarCheck,
  CircleCheck,
  LayoutDashboard,
  Pencil,
  SearchX,
  TriangleAlert,
} from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseTag from '@/shared/components/BaseTag.vue'
import EntityHeading from '@/shared/components/EntityHeading.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import ListedBy from '@/modules/reviews/components/ListedBy.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import RatingSummary from '@/modules/reviews/components/RatingSummary.vue'
import ReviewsPanel from '@/modules/reviews/components/ReviewsPanel.vue'
import WorkshopContact from '@/modules/workshops/components/WorkshopContact.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { fetchReviews } from '@backend/reviews/reviewService'
import { fetchWorkshopById } from '@backend/workshops/workshopService'
import { listedByWorkshop } from '@/modules/reviews/utils/listedBy'
import { workshopIcon } from '@/modules/workshops/constants/workshops'

// One workshop: what they do, where they are and their reviews on the left; booking (or, for the
// person who runs it, their dashboard and "Edit your page") on the right.

const route = useRoute()
const { user } = useAuth()

const {
  data: workshop,
  loading,
  error,
} = useAsyncData(() => fetchWorkshopById(route.params.id), null)
const { data: reviews } = useAsyncData(() => fetchReviews('workshop', route.params.id))
usePageTitle(() => workshop.value?.name)

const isMine = computed(
  () => !!workshop.value?.managerId && workshop.value.managerId === user.value?.id,
)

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
    <EmptyState v-else-if="!workshop" :icon="SearchX" title-tag="h1" title="Workshop not found">
      It may have been removed.
      <template #actions>
        <BaseButton :to="{ name: 'workshops' }">See all workshops</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <!-- Header card -->
      <article class="workshop-hero glass-card">
        <EntityHeading
          size="page"
          :icon="workshopIcon(workshop)"
          :tone="workshop.id"
          :name="workshop.name"
          :verified="workshop.verified"
          verified-label="Verified workshop"
          :location="`${workshop.area}, ${workshop.state}`"
        >
          <RatingSummary :rating="workshop.rating" :count="workshop.reviewCount" />
        </EntityHeading>
        <div class="workshop-hero__body">
          <p class="workshop-hero__description seller-text">{{ workshop.description }}</p>
          <ListedBy class="workshop-hero__lister" v-bind="listedByWorkshop(workshop)" />
        </div>
      </article>

      <div class="workshop-layout">
        <div class="workshop-main">
          <WorkshopContact :workshop="workshop" />

          <!-- What they work on -->
          <section
            v-if="workshop.brands.length || workshop.specialties.length"
            class="glass-card panel"
          >
            <h2 class="section-title">What they work on</h2>
            <div v-if="workshop.brands.length" class="panel__row">
              <span class="panel__label">Car brands</span>
              <div class="tag-row">
                <BaseTag v-for="brand in workshop.brands" :key="brand" tone="blue">
                  {{ brand }}
                </BaseTag>
              </div>
            </div>
            <div v-if="workshop.specialties.length" class="panel__row">
              <span class="panel__label">Specialties</span>
              <div class="tag-row">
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
        <aside v-if="isMine" class="glass-card panel book-panel">
          <h2>This is your workshop</h2>
          <p class="book-panel__steps">Add your address, phone and opening hours to its page.</p>
          <div class="button-row">
            <BaseButton :to="{ name: 'edit-workshop' }"><Pencil :size="15" /> Edit page</BaseButton>
            <BaseButton :to="{ name: 'workshop-dashboard' }" variant="ghost">
              <LayoutDashboard :size="15" /> Bookings
            </BaseButton>
          </div>
        </aside>
        <aside v-else class="glass-card panel book-panel">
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

.workshop-hero__body {
  padding: 0 28px 26px;
}

.workshop-hero__description {
  margin: 0;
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
    padding: 0 20px 22px;
  }
}
</style>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  ArrowLeft,
  CalendarCheck,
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
import PhotoGallery from '@/shared/components/PhotoGallery.vue'
import RatingSummary from '@/modules/reviews/components/RatingSummary.vue'
import ReviewsPanel from '@/modules/reviews/components/ReviewsPanel.vue'
import WorkshopContact from '@/modules/workshops/components/WorkshopContact.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { usePageTitle } from '@/shared/composables/usePageTitle'
import { fetchReviews } from '@backend/reviews/reviewService'
import { fetchWorkshopById } from '@backend/workshops/workshopService'
import { PHOTO_BUCKETS } from '@backend/shared/storageBuckets'
import { listedByWorkshop } from '@/modules/reviews/utils/listedBy'
import { workshopLook } from '@/modules/workshops/constants/workshops'
import { t, translatable } from '@/shared/composables/useLanguage'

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
  translatable('Pick a date and tell the workshop what your car needs.'),
  translatable('The workshop confirms, or suggests another time.'),
  translatable('After the service, leave a verified review.'),
]
</script>

<template>
  <section>
    <RouterLink :to="{ name: 'workshops' }" class="back-link">
      <ArrowLeft :size="16" /> {{ t('All workshops') }}
    </RouterLink>

    <LoadingSkeleton v-if="loading" layout="page" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load this workshop. Please try again later.') }}
    </EmptyState>
    <EmptyState
      v-else-if="!workshop"
      :icon="SearchX"
      title-tag="h1"
      :title="t('Workshop not found')"
    >
      {{ t('It may have been removed.') }}
      <template #actions>
        <BaseButton :to="{ name: 'workshops' }">{{ t('See all workshops') }}</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <header class="workshop-hero" :class="{ 'workshop-hero--photo': workshop.photoPaths.length }">
        <div class="workshop-hero__text">
          <EntityHeading
            :icon="workshopLook(workshop).icon"
            :name="workshop.name"
            :verified="workshop.verified"
            :verified-label="t('Verified workshop')"
            :location="`${workshop.area}, ${t(workshop.state)}`"
          >
            <RatingSummary :rating="workshop.rating" :count="workshop.reviewCount" />
          </EntityHeading>
          <p class="workshop-hero__description seller-text">{{ workshop.description }}</p>
          <ListedBy v-bind="listedByWorkshop(workshop)" />
        </div>
        <PhotoGallery
          v-if="workshop.photoPaths.length"
          :bucket="PHOTO_BUCKETS.workshops"
          :photo-paths="workshop.photoPaths"
          :title="workshop.name"
        />
      </header>

      <div class="workshop-layout open-sections">
        <div class="workshop-main">
          <WorkshopContact :workshop="workshop" />

          <!-- What they work on -->
          <section
            v-if="workshop.brands.length || workshop.specialties.length"
            class="surface-card panel"
          >
            <h2 class="section-title">{{ t('What they work on') }}</h2>
            <div v-if="workshop.brands.length" class="panel__row">
              <span class="panel__label">{{ t('Car brands') }}</span>
              <div class="tag-row">
                <BaseTag v-for="brand in workshop.brands" :key="brand">
                  {{ brand }}
                </BaseTag>
              </div>
            </div>
            <div v-if="workshop.specialties.length" class="panel__row">
              <span class="panel__label">{{ t('Specialties') }}</span>
              <div class="tag-row">
                <BaseTag v-for="specialty in workshop.specialties" :key="specialty">
                  {{ t(specialty) }}
                </BaseTag>
              </div>
            </div>
          </section>

          <ReviewsPanel
            kind="workshop"
            :reviews="reviews"
            :empty-text="t('Book a service and be the first to review.')"
          />
        </div>

        <!-- Booking panel (stays in view on wide screens) -->
        <aside v-if="isMine" class="surface-card panel book-panel">
          <h2>{{ t('This is your workshop') }}</h2>
          <p>{{ t('Add your address, phone and opening hours to its page.') }}</p>
          <div class="button-row">
            <BaseButton :to="{ name: 'edit-workshop' }"
              ><Pencil :size="15" /> {{ t('Edit page') }}</BaseButton
            >
            <BaseButton :to="{ name: 'workshop-dashboard' }" variant="ghost">
              <LayoutDashboard :size="15" /> {{ t('Bookings') }}
            </BaseButton>
          </div>
        </aside>
        <aside v-else class="surface-card panel book-panel">
          <h2>{{ t('Book a service') }}</h2>
          <p>{{ t('Free to book. No payment online.') }}</p>
          <ol class="book-panel__steps">
            <li v-for="(step, index) in HOW_IT_WORKS" :key="step">
              <span>{{ index + 1 }}</span> {{ t(step) }}
            </li>
          </ol>
          <BaseButton :to="bookRoute" class="book-panel__button">
            <CalendarCheck :size="17" /> {{ t('Book appointment') }}
          </BaseButton>
        </aside>
      </div>
    </template>
  </section>
</template>

<style scoped>
.workshop-hero {
  margin-bottom: var(--space-8);
}

.workshop-hero__text {
  display: grid;
  align-content: start;
  gap: var(--space-4);
}

/* what the shop looks like, beside its name; on small screens above it */
.workshop-hero--photo {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-6) clamp(var(--space-6), 5vw, 80px);
}

.workshop-hero__description {
  max-width: 680px;
  font-size: 17px;
}

/* ---------- Two columns: details + booking panel ---------- */
.workshop-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: var(--space-8) clamp(var(--space-6), 5vw, 80px);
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
  padding: var(--space-3) 0;
}

.panel__row + .panel__row {
  border-top: 1px solid var(--color-border);
}

.panel__label {
  color: var(--color-text-muted);
}

/* ---------- Booking panel ---------- */
.book-panel {
  position: sticky;
  top: 96px;
}

.book-panel p {
  margin: 0 0 var(--space-4);
  color: var(--color-text-muted);
}

.book-panel__steps {
  margin: 0 0 var(--space-6);
  padding: 0;
  list-style: none;
}

.book-panel__steps li {
  display: flex;
  gap: 10px;
  padding: 10px 0;
  border-top: 1px solid var(--color-border);
}

.book-panel__steps span {
  flex-shrink: 0;
  width: 20px;
  color: var(--color-text-muted);
  font-family: var(--font-display);
  font-size: 14px;
}

.book-panel__button {
  width: 100%;
}

@media (max-width: 860px) {
  .workshop-hero--photo {
    grid-template-columns: minmax(0, 1fr);
  }

  .workshop-hero__text {
    order: 1;
  }

  .workshop-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  /* on phones the booking panel comes right after the header */
  .book-panel {
    position: static;
    order: -1;
  }
}
</style>

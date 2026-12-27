<script setup>
import { computed } from 'vue'
import { Heart, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import CarListingCard from '@/modules/cars/components/CarListingCard.vue'
import CompareBar from '@/modules/cars/components/CompareBar.vue'
import CarMeetCard from '@/modules/meets/components/CarMeetCard.vue'
import PartListingCard from '@/modules/parts/components/PartListingCard.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useAuth } from '@/modules/account/composables/useAuth'
import { useSavedItems } from '@/modules/saved/composables/useSavedItems'
import { fetchSavedItems, SAVED_ITEM_KINDS } from '@backend/saved/savedItemService'

// Saved: the cars, parts and meets the person put a heart on, in three sections.
// Taking the heart off removes the card from this page straight away.

const { user } = useAuth()
const { isSaved } = useSavedItems()

const { data, loading, error } = useAsyncData(() => fetchSavedItems(user.value.id), {
  cars: [],
  parts: [],
  meets: [],
})

const cars = computed(() =>
  data.value.cars.filter((c) => isSaved(SAVED_ITEM_KINDS.carListing, c.id)),
)
const parts = computed(() =>
  data.value.parts.filter((p) => isSaved(SAVED_ITEM_KINDS.partListing, p.id)),
)
const meets = computed(() =>
  data.value.meets.filter((m) => isSaved(SAVED_ITEM_KINDS.carMeet, m.id)),
)

const isEmpty = computed(() => !cars.value.length && !parts.value.length && !meets.value.length)
</script>

<template>
  <section class="saved">
    <div>
      <h1>Saved</h1>
      <p class="page-subtitle">Cars, parts and meets you put a heart on.</p>
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load your saved items. Please try again later.
    </EmptyState>
    <EmptyState v-else-if="isEmpty" :icon="Heart" title="Nothing saved yet">
      Tap the heart on a car, part or meet to keep it here.
      <template #actions>
        <BaseButton :to="{ name: 'car-listings' }">Browse cars</BaseButton>
        <BaseButton :to="{ name: 'part-listings' }" variant="ghost">Browse parts</BaseButton>
      </template>
    </EmptyState>

    <template v-else>
      <section v-if="cars.length">
        <h2 class="section-title">Cars ({{ cars.length }})</h2>
        <div class="card-grid">
          <CarListingCard
            v-for="car in cars"
            :key="car.id"
            :car="car"
            :show-status="car.status === 'sold'"
          />
        </div>
      </section>
      <section v-if="parts.length">
        <h2 class="section-title">Parts ({{ parts.length }})</h2>
        <div class="card-grid">
          <PartListingCard
            v-for="part in parts"
            :key="part.id"
            :part="part"
            :show-status="part.status === 'sold'"
          />
        </div>
      </section>
      <section v-if="meets.length">
        <h2 class="section-title">Meets ({{ meets.length }})</h2>
        <div class="card-grid">
          <CarMeetCard v-for="meet in meets" :key="meet.id" :meet="meet" />
        </div>
      </section>
    </template>
    <CompareBar />
  </section>
</template>

<style scoped>
.saved {
  display: grid;
  gap: var(--space-8);
  padding-bottom: var(--space-8);
}
</style>

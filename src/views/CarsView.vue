<script setup>
import { computed, ref } from 'vue'
import { CarFront, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ListingCard from '@/components/listings/ListingCard.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { SELLER_TYPES } from '@/constants/cars'
import { fetchLiveListings } from '@/services/listingService'
import { uniqueSorted } from '@/utils/collections'

// Cars for sale, with search and filters.

const { data: listings, loading, error } = useAsyncData(fetchLiveListings)

const searchText = ref('')
const selectedBrand = ref('')
const selectedState = ref('')
const selectedSeller = ref('')
const maxPrice = ref('')

const brandOptions = computed(() => uniqueSorted(listings.value.map((l) => l.brand)))
const stateOptions = computed(() => uniqueSorted(listings.value.map((l) => l.state)))
const sellerOptions = Object.entries(SELLER_TYPES).map(([value, label]) => ({ value, label }))

const filteredListings = computed(() => {
  const query = searchText.value.toLowerCase().trim()
  const priceLimit = Number(maxPrice.value)
  return listings.value.filter(
    (l) =>
      (!selectedBrand.value || l.brand === selectedBrand.value) &&
      (!selectedState.value || l.state === selectedState.value) &&
      (!selectedSeller.value || l.sellerType === selectedSeller.value) &&
      (!priceLimit || l.price <= priceLimit) &&
      (!query || `${l.title} ${l.model} ${l.chassis}`.toLowerCase().includes(query)),
  )
})
</script>

<template>
  <section>
    <div class="cars-header">
      <div>
        <h1>Cars for sale</h1>
        <p class="page-subtitle">JDM cars from private sellers and dealers across Malaysia.</p>
      </div>
      <BaseButton :to="{ name: 'new-listing' }">Sell your car</BaseButton>
    </div>

    <div class="filter-row">
      <input v-model="searchText" type="text" placeholder="Search e.g. FD3S, Supra, RB26" />
      <BaseSelect v-model="selectedBrand" label="All brands" :options="brandOptions" />
      <BaseSelect v-model="selectedState" label="All states" :options="stateOptions" />
      <BaseSelect v-model="selectedSeller" label="All sellers" :options="sellerOptions" />
      <input v-model="maxPrice" type="number" min="0" placeholder="Max price (RM)" />
    </div>

    <EmptyState v-if="loading" loading>Loading cars...</EmptyState>
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load the cars. Please try again later.
    </EmptyState>
    <div v-else-if="filteredListings.length" class="card-grid">
      <ListingCard v-for="listing in filteredListings" :key="listing.id" :listing="listing" />
    </div>
    <EmptyState v-else-if="listings.length" :icon="SearchX" title="No matching cars">
      Try a different search, or clear some filters.
    </EmptyState>
    <EmptyState v-else :icon="CarFront" title="No cars for sale yet">
      Be the first to list your JDM car. It is free and takes a few minutes.
      <template #actions>
        <BaseButton :to="{ name: 'new-listing' }">Sell your car</BaseButton>
      </template>
    </EmptyState>
  </section>
</template>

<style scoped>
.cars-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: var(--space-3);
}
</style>

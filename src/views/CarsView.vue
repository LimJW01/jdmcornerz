<script setup>
import { computed, ref } from 'vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ListingCard from '@/components/listings/ListingCard.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { SELLER_TYPES } from '@/constants/cars'
import { fetchLiveListings } from '@/services/listingService'
import { uniqueSorted } from '@/utils/collections'

const { data: listings, loading, error } = useAsyncData(fetchLiveListings)

const searchText = ref('')
const selectedBrand = ref('')
const selectedState = ref('')
const selectedSeller = ref('')
const maxPrice = ref('')

const brandOptions = computed(() => uniqueSorted(listings.value.map((l) => l.brand)))
const stateOptions = computed(() => uniqueSorted(listings.value.map((l) => l.locationState)))

const filteredListings = computed(() => {
  const query = searchText.value.toLowerCase().trim()
  const priceLimit = Number(maxPrice.value)
  return listings.value.filter(
    (l) =>
      (!selectedBrand.value || l.brand === selectedBrand.value) &&
      (!selectedState.value || l.locationState === selectedState.value) &&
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
      <select v-model="selectedSeller" aria-label="Seller type">
        <option value="">All sellers</option>
        <option v-for="(label, value) in SELLER_TYPES" :key="value" :value="value">
          {{ label }}
        </option>
      </select>
      <input v-model="maxPrice" type="number" min="0" placeholder="Max price (RM)" />
    </div>

    <EmptyState v-if="loading">Loading cars...</EmptyState>
    <EmptyState v-else-if="error">Could not load the cars. Please try again later.</EmptyState>
    <div v-else-if="filteredListings.length" class="card-grid">
      <ListingCard v-for="listing in filteredListings" :key="listing.id" :listing="listing" />
    </div>
    <EmptyState v-else-if="listings.length">No car matches. Try changing the filters.</EmptyState>
    <EmptyState v-else>No cars listed yet. Be the first to sell yours!</EmptyState>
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

<script setup>
import { computed, ref } from 'vue'
import { CarFront, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseNumberInput from '@/components/common/BaseNumberInput.vue'
import BaseSearchInput from '@/components/common/BaseSearchInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import CarListingCard from '@/components/cars/CarListingCard.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { CAR_BRAND_OPTIONS, MALAYSIAN_STATE_OPTIONS, SELLER_TYPES } from '@/constants/cars'
import { fetchCarListings } from '@/services/carListingService'
import { groupLike } from '@/utils/collections'

// Cars for sale, with search and filters.

const { data: cars, loading, error } = useAsyncData(fetchCarListings)

const searchText = ref('')
const selectedBrand = ref('')
const selectedState = ref('')
const selectedSeller = ref('')
const maxPrice = ref(null)

const brandOptions = computed(() =>
  groupLike(
    cars.value.map((l) => l.brand),
    CAR_BRAND_OPTIONS,
  ),
)
const stateOptions = computed(() =>
  groupLike(
    cars.value.map((l) => l.state),
    MALAYSIAN_STATE_OPTIONS,
  ),
)
const sellerOptions = Object.entries(SELLER_TYPES).map(([value, label]) => ({ value, label }))

const filteredCars = computed(() => {
  const query = searchText.value.toLowerCase().trim()
  return cars.value.filter(
    (l) =>
      (!selectedBrand.value || l.brand === selectedBrand.value) &&
      (!selectedState.value || l.state === selectedState.value) &&
      (!selectedSeller.value || l.sellerType === selectedSeller.value) &&
      (!maxPrice.value || l.price <= maxPrice.value) &&
      (!query || `${l.title} ${l.model} ${l.chassis}`.toLowerCase().includes(query)),
  )
})
</script>

<template>
  <section>
    <div class="page-header">
      <div>
        <h1>Cars for sale</h1>
        <p class="page-subtitle">JDM cars from private sellers and dealers across Malaysia.</p>
      </div>
      <BaseButton :to="{ name: 'new-car-listing' }">Sell your car</BaseButton>
    </div>

    <div class="filter-row">
      <BaseSearchInput v-model="searchText" placeholder="Search e.g. FD3S, Supra, RB26" />
      <BaseSelect v-model="selectedBrand" label="All brands" :options="brandOptions" />
      <BaseSelect v-model="selectedState" label="All states" :options="stateOptions" />
      <BaseSelect v-model="selectedSeller" label="All sellers" :options="sellerOptions" />
      <BaseNumberInput v-model="maxPrice" prefix="RM" placeholder="Max price" />
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load the cars. Please try again later.
    </EmptyState>
    <div v-else-if="filteredCars.length" class="card-grid">
      <CarListingCard v-for="car in filteredCars" :key="car.id" :car="car" />
    </div>
    <EmptyState v-else-if="cars.length" :icon="SearchX" title="No matching cars">
      Try a different search, or clear some filters.
    </EmptyState>
    <EmptyState v-else :icon="CarFront" title="No cars for sale yet">
      Be the first to list your JDM car. It is free and takes a few minutes.
      <template #actions>
        <BaseButton :to="{ name: 'new-car-listing' }">Sell your car</BaseButton>
      </template>
    </EmptyState>
  </section>
</template>

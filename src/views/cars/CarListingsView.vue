<script setup>
import { computed } from 'vue'
import { CarFront, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseNumberInput from '@/components/common/BaseNumberInput.vue'
import BaseSearchInput from '@/components/common/BaseSearchInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import ResultsBar from '@/components/common/ResultsBar.vue'
import CarListingCard from '@/components/cars/CarListingCard.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { useListFilters } from '@/composables/useListFilters'
import { CAR_BRAND_OPTIONS, CAR_LISTING_SORTS, MALAYSIAN_STATE_OPTIONS } from '@/constants/cars'
import { sellerTypeOptions } from '@/constants/sellers'
import { fetchCarListings } from '@/services/carListingService'
import { groupLike } from '@/utils/collections'

// Cars for sale, with search and filters.

const { data: cars, loading, error } = useAsyncData(fetchCarListings)

const { filters, sortBy, isFiltered, clearFilters, applySort } = useListFilters(
  { search: '', brand: '', state: '', sellerType: '', maxPrice: null },
  CAR_LISTING_SORTS,
)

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
const sellerOptions = sellerTypeOptions(['individual', 'dealer'])

const filteredCars = computed(() => {
  const query = filters.search.toLowerCase().trim()
  const matches = cars.value.filter(
    (l) =>
      (!filters.brand || l.brand === filters.brand) &&
      (!filters.state || l.state === filters.state) &&
      (!filters.sellerType || l.sellerType === filters.sellerType) &&
      (!filters.maxPrice || l.price <= filters.maxPrice) &&
      (!query || `${l.title} ${l.model} ${l.chassis}`.toLowerCase().includes(query)),
  )
  return applySort(matches)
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
      <BaseSearchInput v-model="filters.search" placeholder="Search Supra, FD3S..." />
      <BaseSelect v-model="filters.brand" label="All brands" :options="brandOptions" />
      <BaseSelect v-model="filters.state" label="All states" :options="stateOptions" />
      <BaseSelect v-model="filters.sellerType" label="All sellers" :options="sellerOptions" />
      <BaseNumberInput v-model="filters.maxPrice" prefix="RM" placeholder="Max price" />
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load the cars. Please try again later.
    </EmptyState>
    <template v-else>
      <ResultsBar
        v-if="cars.length"
        v-model:sort="sortBy"
        :count="filteredCars.length"
        noun="car"
        :sort-options="CAR_LISTING_SORTS"
        :is-filtered="isFiltered"
        @clear="clearFilters"
      />
      <div v-if="filteredCars.length" class="card-grid">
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
    </template>
  </section>
</template>

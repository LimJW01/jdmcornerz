<script setup>
import { computed } from 'vue'
import { KeyRound, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseNumberInput from '@/components/common/BaseNumberInput.vue'
import BaseSearchInput from '@/components/common/BaseSearchInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import ResultsBar from '@/components/common/ResultsBar.vue'
import RentalCarCard from '@/components/rentals/RentalCarCard.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { useListFilters } from '@/composables/useListFilters'
import { CAR_BRAND_OPTIONS, MALAYSIAN_STATE_OPTIONS, TRANSMISSIONS } from '@/constants/cars'
import { RENTAL_CAR_SORTS } from '@/constants/rentals'
import { fetchRentalCars } from '@/services/rentalCarService'
import { groupLike } from '@/utils/collections'

// Cars for rent, with search and filters.

const { data: cars, loading, error } = useAsyncData(fetchRentalCars)

const { filters, sortBy, isFiltered, clearFilters, applySort } = useListFilters(
  { search: '', brand: '', state: '', transmission: '', maxRate: null },
  RENTAL_CAR_SORTS,
)

const brandOptions = computed(() =>
  groupLike(
    cars.value.map((c) => c.brand),
    CAR_BRAND_OPTIONS,
  ),
)
const stateOptions = computed(() =>
  groupLike(
    cars.value.map((c) => c.state),
    MALAYSIAN_STATE_OPTIONS,
  ),
)

const filteredCars = computed(() => {
  const query = filters.search.toLowerCase().trim()
  const matches = cars.value.filter(
    (c) =>
      (!filters.brand || c.brand === filters.brand) &&
      (!filters.state || c.state === filters.state) &&
      (!filters.transmission || c.transmission === filters.transmission) &&
      (!filters.maxRate || c.dailyRate <= filters.maxRate) &&
      (!query ||
        `${c.title} ${c.model} ${c.chassis} ${c.pickupArea}`.toLowerCase().includes(query)),
  )
  return applySort(matches)
})
</script>

<template>
  <section>
    <div class="page-header">
      <div>
        <h1>Car rentals</h1>
        <p class="page-subtitle">
          Rent a JDM car from its owner. Pick your dates, or make an offer.
        </p>
      </div>
      <BaseButton :to="{ name: 'new-rental-car' }">List your car</BaseButton>
    </div>

    <div class="filter-row">
      <BaseSearchInput v-model="filters.search" placeholder="Search Civic, GR86, Bangsar..." />
      <BaseSelect v-model="filters.brand" label="All brands" :options="brandOptions" />
      <BaseSelect v-model="filters.state" label="All states" :options="stateOptions" />
      <BaseSelect v-model="filters.transmission" label="Any gearbox" :options="TRANSMISSIONS" />
      <BaseNumberInput v-model="filters.maxRate" prefix="RM" placeholder="Max per day" />
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load the rental cars. Please try again later.
    </EmptyState>
    <template v-else>
      <ResultsBar
        v-if="cars.length"
        v-model:sort="sortBy"
        :count="filteredCars.length"
        noun="car"
        :sort-options="RENTAL_CAR_SORTS"
        :is-filtered="isFiltered"
        @clear="clearFilters"
      />
      <div v-if="filteredCars.length" class="card-grid">
        <RentalCarCard v-for="car in filteredCars" :key="car.id" :car="car" />
      </div>
      <EmptyState v-else-if="cars.length" :icon="SearchX" title="No matching cars">
        Try a different search, or clear some filters.
      </EmptyState>
      <EmptyState v-else :icon="KeyRound" title="No cars for rent yet">
        Have a JDM car that sits in the garage? List it for rent and let it earn for you.
        <template #actions>
          <BaseButton :to="{ name: 'new-rental-car' }">List your car</BaseButton>
        </template>
      </EmptyState>
    </template>
  </section>
</template>

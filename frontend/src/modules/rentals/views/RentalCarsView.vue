<script setup>
import { computed } from 'vue'
import { KeyRound, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import BaseSearchInput from '@/shared/components/BaseSearchInput.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PageHero from '@/shared/components/PageHero.vue'
import ResultsBar from '@/shared/components/ResultsBar.vue'
import RentalCarCard from '@/modules/rentals/components/RentalCarCard.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useListFilters } from '@/shared/composables/useListFilters'
import { CAR_BRAND_OPTIONS, TRANSMISSIONS } from '@/shared/constants/carOptions'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { RENTAL_CAR_SORTS } from '@/modules/rentals/constants/rentals'
import { fetchRentalCars } from '@backend/rentals/rentalCarService'
import { groupLike } from '@/shared/utils/collections'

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
    <PageHero
      title="Car rentals"
      subtitle="Rent a JDM car from its owner. Pick your dates, or make an offer."
    >
      <BaseButton :to="{ name: 'new-rental-car' }">List your car</BaseButton>
    </PageHero>

    <div class="filter-row">
      <BaseSearchInput v-model="filters.search" placeholder="Search Civic, GR86, Bangsar..." />
      <BaseSelect v-model="filters.brand" label="All brands" :options="brandOptions" />
      <BaseSelect v-model="filters.state" label="All states" :options="stateOptions" />
      <BaseSelect v-model="filters.transmission" label="Any gearbox" :options="TRANSMISSIONS" />
      <BaseNumberInput
        v-model="filters.maxRate"
        prefix="RM"
        placeholder="Max per day"
        label="Max per day"
      />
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

<script setup>
import { computed } from 'vue'
import { CarFront, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseNumberInput from '@/shared/components/BaseNumberInput.vue'
import BaseSearchInput from '@/shared/components/BaseSearchInput.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PageHero from '@/shared/components/PageHero.vue'
import ResultsBar from '@/shared/components/ResultsBar.vue'
import CarListingCard from '@/modules/cars/components/CarListingCard.vue'
import CompareBar from '@/modules/cars/components/CompareBar.vue'
import MoreCarsFromPartners from '@/modules/partners/components/MoreCarsFromPartners.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useListFilters } from '@/shared/composables/useListFilters'
import { CAR_LISTING_SORTS } from '@/modules/cars/constants/cars'
import { CAR_BRAND_OPTIONS } from '@/shared/constants/carOptions'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { sellerTypeOptions } from '@/modules/reviews/constants/sellers'
import { fetchCarListings } from '@backend/cars/carListingService'
import { groupLike } from '@/shared/utils/collections'
import { t } from '@/shared/composables/useLanguage'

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

// "Find my car", filled in with what is being looked for here.
const wantedCarRoute = computed(() => ({
  name: 'wanted-cars',
  query: {
    brand: filters.brand || undefined,
    model: filters.search.trim() || undefined,
    state: filters.state || undefined,
    maxPrice: filters.maxPrice ?? undefined,
  },
}))
</script>

<template>
  <section>
    <PageHero
      :title="t('Cars for sale')"
      :subtitle="t('JDM cars from private sellers and dealers across Malaysia.')"
    >
      <div class="button-row">
        <BaseButton :to="{ name: 'new-car-listing' }">{{ t('Sell your car') }}</BaseButton>
        <BaseButton :to="wantedCarRoute" variant="ghost">{{ t('Find my car') }}</BaseButton>
        <BaseButton :to="{ name: 'car-buying-guide' }" variant="ghost">{{
          t('Buying guide')
        }}</BaseButton>
      </div>
    </PageHero>

    <div class="filter-row">
      <BaseSearchInput v-model="filters.search" :placeholder="t('Search Supra, FD3S...')" />
      <BaseSelect v-model="filters.brand" :label="t('All brands')" :options="brandOptions" />
      <BaseSelect v-model="filters.state" :label="t('All states')" :options="stateOptions" />
      <BaseSelect v-model="filters.sellerType" :label="t('All sellers')" :options="sellerOptions" />
      <BaseNumberInput
        v-model="filters.maxPrice"
        prefix="RM"
        :placeholder="t('Max price')"
        :label="t('Max price')"
      />
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load the cars. Please try again later.') }}
    </EmptyState>
    <template v-else>
      <ResultsBar
        v-if="cars.length"
        v-model:sort="sortBy"
        :count="filteredCars.length"
        :noun="t('car')"
        :plural="t('cars')"
        :sort-options="CAR_LISTING_SORTS"
        :is-filtered="isFiltered"
        @clear="clearFilters"
      />
      <div v-if="filteredCars.length" class="card-grid">
        <CarListingCard v-for="car in filteredCars" :key="car.id" :car="car" />
      </div>
      <EmptyState v-else-if="cars.length" :icon="SearchX" :title="t('No matching cars')">
        {{ t('Try a different search, or let us tell you when one is posted.') }}
        <template #actions>
          <BaseButton :to="wantedCarRoute">{{ t('Tell me when one is posted') }}</BaseButton>
        </template>
      </EmptyState>
      <EmptyState v-else :icon="CarFront" :title="t('No cars for sale yet')">
        {{ t('Be the first to list your JDM car. It is free and takes a few minutes.') }}
        <template #actions>
          <BaseButton :to="{ name: 'new-car-listing' }">{{ t('Sell your car') }}</BaseButton>
        </template>
      </EmptyState>
    </template>

    <MoreCarsFromPartners :car="`${filters.brand} ${filters.search}`.trim()" />
    <CompareBar />
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { Cog, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseSearchInput from '@/shared/components/BaseSearchInput.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PageHero from '@/shared/components/PageHero.vue'
import ResultsBar from '@/shared/components/ResultsBar.vue'
import PartAlertPanel from '@/modules/parts/components/PartAlertPanel.vue'
import PartListingCard from '@/modules/parts/components/PartListingCard.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useListFilters } from '@/shared/composables/useListFilters'
import { CAR_BRAND_OPTIONS } from '@/shared/constants/carOptions'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { PART_CATEGORIES, PART_LISTING_SORTS } from '@/modules/parts/constants/parts'
import { SELLER_TYPES, sellerTypeOptions } from '@/modules/reviews/constants/sellers'
import { fetchPartListings } from '@backend/parts/partListingService'
import { groupLike } from '@/shared/utils/collections'
import { t } from '@/shared/composables/useLanguage'

// Half-cut and used parts for sale, with search and filters, and alerts for parts not posted yet.

const { data: parts, loading, error } = useAsyncData(fetchPartListings)

const { filters, sortBy, isFiltered, clearFilters, applySort } = useListFilters(
  { search: '', category: '', brand: '', state: '', sellerType: '' },
  PART_LISTING_SORTS,
)

const brandOptions = computed(() =>
  groupLike(
    parts.value.map((p) => p.brand),
    CAR_BRAND_OPTIONS,
  ),
)
const stateOptions = computed(() =>
  groupLike(
    parts.value.map((p) => p.state),
    MALAYSIAN_STATE_OPTIONS,
  ),
)

const sellerOptions = sellerTypeOptions(Object.keys(SELLER_TYPES))

const filteredParts = computed(() => {
  const query = filters.search.toLowerCase().trim()
  const matches = parts.value.filter(
    (p) =>
      (!filters.category || p.category === filters.category) &&
      (!filters.brand || p.brand === filters.brand) &&
      (!filters.state || p.state === filters.state) &&
      (!filters.sellerType || p.sellerType === filters.sellerType) &&
      (!query || `${p.title} ${p.chassis} ${p.engine}`.toLowerCase().includes(query)),
  )
  return applySort(matches)
})
</script>

<template>
  <section>
    <PageHero
      :title="t('Half-cut & used parts')"
      :subtitle="t('Search by chassis code (e.g. FD3S, JZA80) or engine (e.g. 13B, 2JZ).')"
    >
      <BaseButton :to="{ name: 'new-part-listing' }">{{ t('Sell a part') }}</BaseButton>
    </PageHero>

    <div class="filter-row">
      <BaseSearchInput v-model="filters.search" :placeholder="t('Search FD3S, 2JZ...')" />
      <BaseSelect v-model="filters.category" :label="t('All types')" :options="PART_CATEGORIES" />
      <BaseSelect v-model="filters.brand" :label="t('All brands')" :options="brandOptions" />
      <BaseSelect v-model="filters.state" :label="t('All states')" :options="stateOptions" />
      <BaseSelect v-model="filters.sellerType" :label="t('All sellers')" :options="sellerOptions" />
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load parts. Please try again later.') }}
    </EmptyState>
    <template v-else>
      <ResultsBar
        v-if="parts.length"
        v-model:sort="sortBy"
        :count="filteredParts.length"
        :noun="t('part')"
        :plural="t('parts')"
        :sort-options="PART_LISTING_SORTS"
        :is-filtered="isFiltered"
        @clear="clearFilters"
      />
      <div v-if="filteredParts.length" class="card-grid">
        <PartListingCard v-for="part in filteredParts" :key="part.id" :part="part" />
      </div>
      <EmptyState v-else-if="parts.length" :icon="SearchX" :title="t('Nothing found')">
        {{ t('Try another chassis code or engine, or clear some filters.') }}
      </EmptyState>
      <EmptyState v-else :icon="Cog" :title="t('No parts for sale yet')">
        {{ t('Got a half-cut or spare parts? List them for free.') }}
        <template #actions>
          <BaseButton :to="{ name: 'new-part-listing' }">{{ t('Sell a part') }}</BaseButton>
        </template>
      </EmptyState>
      <PartAlertPanel :suggestion="filteredParts.length ? '' : filters.search" />
    </template>
  </section>
</template>

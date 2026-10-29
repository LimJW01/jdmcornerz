<script setup>
import { computed, ref } from 'vue'
import { Cog, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseSearchInput from '@/components/common/BaseSearchInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import PartListingCard from '@/components/parts/PartListingCard.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { CAR_BRAND_OPTIONS, MALAYSIAN_STATE_OPTIONS } from '@/constants/cars'
import { PART_CATEGORIES } from '@/constants/parts'
import { fetchPartListings } from '@/services/partListingService'
import { groupLike } from '@/utils/collections'

// Half-cut and used parts for sale, with search and filters.

const { data: parts, loading, error } = useAsyncData(fetchPartListings)

const searchText = ref('')
const selectedCategory = ref('')
const selectedBrand = ref('')
const selectedState = ref('')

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

const filteredParts = computed(() => {
  const query = searchText.value.toLowerCase().trim()
  return parts.value.filter(
    (p) =>
      (!selectedCategory.value || p.category === selectedCategory.value) &&
      (!selectedBrand.value || p.brand === selectedBrand.value) &&
      (!selectedState.value || p.state === selectedState.value) &&
      (!query || `${p.title} ${p.chassis} ${p.engine}`.toLowerCase().includes(query)),
  )
})
</script>

<template>
  <section>
    <div class="page-header">
      <div>
        <h1>Half-cut &amp; used parts</h1>
        <p class="page-subtitle">
          Search by chassis code (e.g. FD3S, JZA80) or engine (e.g. 13B, 2JZ).
        </p>
      </div>
      <BaseButton :to="{ name: 'new-part-listing' }">Sell a part</BaseButton>
    </div>

    <div class="filter-row">
      <BaseSearchInput v-model="searchText" placeholder="Search e.g. FD3S, 2JZ, SR20" />
      <BaseSelect v-model="selectedCategory" label="All types" :options="PART_CATEGORIES" />
      <BaseSelect v-model="selectedBrand" label="All brands" :options="brandOptions" />
      <BaseSelect v-model="selectedState" label="All states" :options="stateOptions" />
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load parts. Please try again later.
    </EmptyState>
    <div v-else-if="filteredParts.length" class="card-grid">
      <PartListingCard v-for="part in filteredParts" :key="part.id" :part="part" />
    </div>
    <EmptyState v-else-if="parts.length" :icon="SearchX" title="Nothing found">
      Try another chassis code or engine, or clear some filters.
    </EmptyState>
    <EmptyState v-else :icon="Cog" title="No parts for sale yet">
      Got a half-cut or spare parts? List them for free.
      <template #actions>
        <BaseButton :to="{ name: 'new-part-listing' }">Sell a part</BaseButton>
      </template>
    </EmptyState>
  </section>
</template>

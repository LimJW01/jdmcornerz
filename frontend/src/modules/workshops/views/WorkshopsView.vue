<script setup>
import { computed } from 'vue'
import { TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import PageHero from '@/shared/components/PageHero.vue'
import ResultsBar from '@/shared/components/ResultsBar.vue'
import WorkshopCard from '@/modules/workshops/components/WorkshopCard.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useListFilters } from '@/shared/composables/useListFilters'
import { CAR_BRAND_OPTIONS } from '@/shared/constants/carOptions'
import { MALAYSIAN_STATE_OPTIONS } from '@/shared/constants/stateOptions'
import { WORKSHOP_SORTS } from '@/modules/workshops/constants/workshops'
import { fetchWorkshops } from '@backend/workshops/workshopService'
import { groupLike, uniqueSorted } from '@/shared/utils/collections'
import { t } from '@/shared/composables/useLanguage'

// Loads the workshops from the database when the page opens.
const { data: workshops, loading, error } = useAsyncData(fetchWorkshops)

// What the user picked in each dropdown ('' means "no filter"), and the sort order.
const { filters, sortBy, isFiltered, clearFilters, applySort } = useListFilters(
  { brand: '', specialty: '', state: '' },
  WORKSHOP_SORTS,
)

// Dropdown options are built from whatever the database returned.
const brandOptions = computed(() =>
  groupLike(
    workshops.value.flatMap((w) => w.brands),
    CAR_BRAND_OPTIONS,
  ),
)
const specialtyOptions = computed(() => uniqueSorted(workshops.value.flatMap((w) => w.specialties)))
const stateOptions = computed(() =>
  groupLike(
    workshops.value.map((w) => w.state),
    MALAYSIAN_STATE_OPTIONS,
  ),
)

// Recalculates automatically whenever a dropdown or the sort order changes.
const filteredWorkshops = computed(() =>
  applySort(
    workshops.value.filter(
      (w) =>
        (!filters.brand || w.brands.includes(filters.brand)) &&
        (!filters.specialty || w.specialties.includes(filters.specialty)) &&
        (!filters.state || w.state === filters.state),
    ),
  ),
)
</script>

<template>
  <section>
    <PageHero
      :title="t('Find a trusted workshop')"
      :subtitle="
        t(
          'Filter by your car brand and the kind of work you need, or describe the job once and compare prices.',
        )
      "
    >
      <BaseButton :to="{ name: 'new-quote-request' }">{{ t('Get quotes') }}</BaseButton>
    </PageHero>

    <div class="filter-row">
      <BaseSelect v-model="filters.brand" :label="t('All brands')" :options="brandOptions" />
      <BaseSelect
        v-model="filters.specialty"
        :label="t('All specialties')"
        :options="specialtyOptions"
      />
      <BaseSelect v-model="filters.state" :label="t('All states')" :options="stateOptions" />
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      {{ t('Could not load workshops. Please try again later.') }}
    </EmptyState>
    <template v-else>
      <ResultsBar
        v-if="workshops.length"
        v-model:sort="sortBy"
        :count="filteredWorkshops.length"
        :noun="t('workshop')"
        :plural="t('workshops')"
        :sort-options="WORKSHOP_SORTS"
        :is-filtered="isFiltered"
        @clear="clearFilters"
      />
      <div v-if="filteredWorkshops.length" class="card-grid">
        <WorkshopCard
          v-for="workshop in filteredWorkshops"
          :key="workshop.id"
          :workshop="workshop"
        />
      </div>
      <EmptyState v-else>{{ t('No workshop matches. Try changing the filters.') }}</EmptyState>
    </template>
  </section>
</template>

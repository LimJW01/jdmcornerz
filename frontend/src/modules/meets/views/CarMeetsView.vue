<script setup>
import { computed } from 'vue'
import { CalendarX, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseSelect from '@/shared/components/BaseSelect.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import LoadingSkeleton from '@/shared/components/LoadingSkeleton.vue'
import ResultsBar from '@/shared/components/ResultsBar.vue'
import CarMeetCard from '@/modules/meets/components/CarMeetCard.vue'
import { useAsyncData } from '@/shared/composables/useAsyncData'
import { useListFilters } from '@/shared/composables/useListFilters'
import { MALAYSIAN_STATE_OPTIONS } from '@/modules/cars/constants/cars'
import { MEET_TYPES } from '@/modules/meets/constants/meets'
import { fetchUpcomingCarMeets } from '@backend/meets/carMeetService'
import { groupLike } from '@/shared/utils/collections'

// Upcoming car meets, touge runs, track days and car shows, soonest first.

const { data: meets, loading, error } = useAsyncData(fetchUpcomingCarMeets)

// Meets are always shown soonest first, so there is no sort order to choose.
const { filters, isFiltered, clearFilters } = useListFilters({ meetType: '', state: '' })

const stateOptions = computed(() =>
  groupLike(
    meets.value.map((m) => m.state),
    MALAYSIAN_STATE_OPTIONS,
  ),
)

const filteredMeets = computed(() =>
  meets.value.filter(
    (m) =>
      (!filters.meetType || m.meetType === filters.meetType) &&
      (!filters.state || m.state === filters.state),
  ),
)
</script>

<template>
  <section>
    <div class="page-header">
      <div>
        <h1>Car meets &amp; events</h1>
        <p class="page-subtitle">
          JDM meets, touge runs, track days and car shows across Malaysia.
        </p>
      </div>
      <BaseButton :to="{ name: 'new-car-meet' }">Post a meet</BaseButton>
    </div>

    <div class="filter-row">
      <BaseSelect v-model="filters.meetType" label="All events" :options="MEET_TYPES" />
      <BaseSelect v-model="filters.state" label="All states" :options="stateOptions" />
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load meets. Please try again later.
    </EmptyState>
    <template v-else>
      <ResultsBar
        v-if="meets.length"
        :count="filteredMeets.length"
        noun="upcoming event"
        :is-filtered="isFiltered"
        @clear="clearFilters"
      />
      <div v-if="filteredMeets.length" class="card-grid">
        <CarMeetCard v-for="meet in filteredMeets" :key="meet.id" :meet="meet" />
      </div>
      <EmptyState v-else-if="meets.length" :icon="SearchX" title="No matching events">
        Try another type of event or state.
      </EmptyState>
      <EmptyState v-else :icon="CalendarX" title="No upcoming meets yet">
        Organising a meet or touge run? Post it here so others can join.
        <template #actions>
          <BaseButton :to="{ name: 'new-car-meet' }">Post a meet</BaseButton>
        </template>
      </EmptyState>
    </template>
  </section>
</template>

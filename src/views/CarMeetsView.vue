<script setup>
import { computed, ref } from 'vue'
import { CalendarX, SearchX, TriangleAlert } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import CarMeetCard from '@/components/meets/CarMeetCard.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { MALAYSIAN_STATE_OPTIONS } from '@/constants/cars'
import { MEET_TYPES } from '@/constants/meets'
import { fetchUpcomingCarMeets } from '@/services/carMeetService'
import { groupLike } from '@/utils/collections'

// Upcoming car meets, touge runs, track days and car shows, soonest first.

const { data: meets, loading, error } = useAsyncData(fetchUpcomingCarMeets)

const selectedType = ref('')
const selectedState = ref('')

const stateOptions = computed(() =>
  groupLike(
    meets.value.map((m) => m.state),
    MALAYSIAN_STATE_OPTIONS,
  ),
)

const filteredMeets = computed(() =>
  meets.value.filter(
    (m) =>
      (!selectedType.value || m.meetType === selectedType.value) &&
      (!selectedState.value || m.state === selectedState.value),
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
      <BaseSelect v-model="selectedType" label="All events" :options="MEET_TYPES" />
      <BaseSelect v-model="selectedState" label="All states" :options="stateOptions" />
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load meets. Please try again later.
    </EmptyState>
    <div v-else-if="filteredMeets.length" class="card-grid">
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
  </section>
</template>

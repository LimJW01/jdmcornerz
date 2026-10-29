<script setup>
import { computed, ref } from 'vue'
import { TriangleAlert } from 'lucide-vue-next'
import BaseSelect from '@/components/common/BaseSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import WorkshopCard from '@/components/workshops/WorkshopCard.vue'
import { useAsyncData } from '@/composables/useAsyncData'
import { CAR_BRAND_OPTIONS, MALAYSIAN_STATE_OPTIONS } from '@/constants/cars'
import { fetchWorkshops } from '@/services/workshopService'
import { groupLike, uniqueSorted } from '@/utils/collections'

// Loads the workshops from the database when the page opens.
const { data: workshops, loading, error } = useAsyncData(fetchWorkshops)

// What the user picked in each dropdown ('' means "no filter").
const selectedBrand = ref('')
const selectedSpecialty = ref('')
const selectedState = ref('')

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

// Recalculates automatically whenever a dropdown changes.
const filteredWorkshops = computed(() =>
  workshops.value.filter(
    (w) =>
      (!selectedBrand.value || w.brands.includes(selectedBrand.value)) &&
      (!selectedSpecialty.value || w.specialties.includes(selectedSpecialty.value)) &&
      (!selectedState.value || w.state === selectedState.value),
  ),
)
</script>

<template>
  <section>
    <h1>Find a trusted workshop</h1>
    <p class="page-subtitle">Filter by your car brand and the kind of work you need.</p>

    <div class="filter-row">
      <BaseSelect v-model="selectedBrand" label="All brands" :options="brandOptions" />
      <BaseSelect v-model="selectedSpecialty" label="All specialties" :options="specialtyOptions" />
      <BaseSelect v-model="selectedState" label="All states" :options="stateOptions" />
    </div>

    <LoadingSkeleton v-if="loading" />
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load workshops. Please try again later.
    </EmptyState>
    <div v-else-if="filteredWorkshops.length" class="card-grid">
      <WorkshopCard v-for="workshop in filteredWorkshops" :key="workshop.id" :workshop="workshop" />
    </div>
    <EmptyState v-else>No workshop matches. Try changing the filters.</EmptyState>
  </section>
</template>

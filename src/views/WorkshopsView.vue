<script setup>
import { computed, ref } from 'vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import WorkshopCard from '@/components/workshops/WorkshopCard.vue'
import { workshops } from '@/data/workshops'
import { uniqueSorted } from '@/utils/collections'

// What the user picked in each dropdown ('' means "no filter").
const selectedBrand = ref('')
const selectedSpecialty = ref('')
const selectedState = ref('')

const brandOptions = uniqueSorted(workshops.flatMap((w) => w.brands))
const specialtyOptions = uniqueSorted(workshops.flatMap((w) => w.specialties))
const stateOptions = uniqueSorted(workshops.map((w) => w.state))

// Recalculates automatically whenever a dropdown changes.
const filteredWorkshops = computed(() =>
  workshops.filter(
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

    <div v-if="filteredWorkshops.length" class="card-grid">
      <WorkshopCard v-for="workshop in filteredWorkshops" :key="workshop.id" :workshop="workshop" />
    </div>
    <EmptyState v-else>No workshop matches. Try changing the filters.</EmptyState>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import PartCard from '@/components/parts/PartCard.vue'
import { parts } from '@/data/parts'
import { uniqueSorted } from '@/utils/collections'

const searchText = ref('')
const selectedBrand = ref('')

const brandOptions = uniqueSorted(parts.map((p) => p.brand))

const filteredParts = computed(() => {
  const query = searchText.value.toLowerCase().trim()
  return parts.filter(
    (p) =>
      (!selectedBrand.value || p.brand === selectedBrand.value) &&
      (!query || `${p.title} ${p.chassis} ${p.engine}`.toLowerCase().includes(query)),
  )
})
</script>

<template>
  <section>
    <h1>Half-cut &amp; used parts</h1>
    <p class="page-subtitle">
      Search by chassis code (e.g. FD3S, JZA80) or engine (e.g. 13B, 2JZ).
    </p>

    <div class="filter-row">
      <input v-model="searchText" type="text" placeholder="Type FD3S, 2JZ, SR20..." />
      <BaseSelect v-model="selectedBrand" label="All brands" :options="brandOptions" />
    </div>

    <div v-if="filteredParts.length" class="card-grid">
      <PartCard v-for="part in filteredParts" :key="part.id" :part="part" />
    </div>
    <EmptyState v-else>Nothing found. Try another chassis code or engine.</EmptyState>
  </section>
</template>

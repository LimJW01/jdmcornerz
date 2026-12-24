<script setup>
import BaseSelect from '@/shared/components/BaseSelect.vue'

// The line above a list of results: how many there are ("8 cars"), a "Clear filters" link when
// filters are set, and an optional "Sort by" dropdown.
//   <ResultsBar :count="cars.length" noun="car" v-model:sort="sortBy" :sort-options="CAR_LISTING_SORTS"
//               :is-filtered="isFiltered" @clear="clearFilters" />
const props = defineProps({
  count: { type: Number, required: true },
  noun: { type: String, required: true }, // e.g. "car"
  plural: { type: String, default: '' }, // only needed when it is not noun + "s"
  sortOptions: { type: Array, default: () => [] },
  isFiltered: { type: Boolean, default: false },
})

const sort = defineModel('sort', { type: String, default: '' })
const emit = defineEmits(['clear'])

function nounFor(count) {
  return count === 1 ? props.noun : props.plural || `${props.noun}s`
}
</script>

<template>
  <div class="results-bar">
    <p class="results-bar__count" role="status">
      <strong>{{ count }}</strong> {{ nounFor(count) }}{{ isFiltered ? ' found' : '' }}
      <button v-if="isFiltered" type="button" class="results-bar__clear" @click="emit('clear')">
        Clear filters
      </button>
    </p>
    <div v-if="sortOptions.length" class="results-bar__sort">
      <span class="results-bar__sort-label">Sort by</span>
      <BaseSelect v-model="sort" label="Sort by" :options="sortOptions" :allow-empty="false" />
    </div>
  </div>
</template>

<style scoped>
.results-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
  margin-bottom: var(--space-6);
}

.results-bar__count {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  font-size: 14px;
  color: var(--color-text);
}

.results-bar__clear {
  padding: 2px 8px;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--color-text);
  text-decoration: underline;
  text-underline-offset: 3px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.results-bar__sort {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 240px;
  white-space: nowrap;
}

.results-bar__sort-label {
  font-size: 14px;
  color: var(--color-text-muted);
}
</style>

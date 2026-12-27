<script setup>
import { computed } from 'vue'
import { t } from '@/shared/composables/useLanguage'

// The key facts about a car or part as ruled rows, like the sheet of a car auction.
//   <SpecSheet :items="[{ label: 'Mileage', value: '98,000 km' }, ...]" />
// Items without a value are left out, so optional facts (e.g. a grade) simply disappear.
const props = defineProps({
  items: { type: Array, required: true }, // [{ label, value, wide? }]
})

const shown = computed(() => props.items.filter((item) => item.value))
</script>

<template>
  <section>
    <h2>{{ t('Details') }}</h2>
    <dl class="spec-sheet">
      <div
        v-for="item in shown"
        :key="item.label"
        class="spec-sheet__row"
        :class="{ 'spec-sheet__row--wide': item.wide }"
      >
        <dt>{{ item.label }}</dt>
        <dd>{{ item.value }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.spec-sheet {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  column-gap: var(--space-8);
  margin: 0;
}

.spec-sheet__row {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  padding: 13px 0;
  border-top: 1px solid var(--color-border);
}

/* long values such as "what is included" take the full width */
.spec-sheet__row--wide {
  grid-column: 1 / -1;
}

.spec-sheet__row dt {
  flex-shrink: 0;
  color: var(--color-text-muted);
}

.spec-sheet__row dd {
  margin: 0;
  overflow-wrap: anywhere;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
</style>

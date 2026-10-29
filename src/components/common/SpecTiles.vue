<script setup>
import { computed } from 'vue'

// "At a glance": the key facts about a car or part as a grid of tiles, each with an icon.
//   <SpecTiles :items="[{ icon: Gauge, label: 'Mileage', value: '98,000 km' }, ...]" />
// Items without a value are left out, so optional facts (e.g. a grade) simply disappear.
const props = defineProps({
  title: { type: String, default: 'At a glance' },
  items: { type: Array, required: true }, // [{ icon, label, value, wide? }]
})

const shown = computed(() => props.items.filter((item) => item.value))
</script>

<template>
  <section class="spec-tiles glass-card panel">
    <h2>{{ title }}</h2>
    <dl class="spec-tiles__grid">
      <div
        v-for="item in shown"
        :key="item.label"
        class="spec-tiles__tile"
        :class="{ 'spec-tiles__tile--wide': item.wide }"
      >
        <span class="spec-tiles__icon"><component :is="item.icon" :size="18" /></span>
        <span class="spec-tiles__text">
          <dt>{{ item.label }}</dt>
          <dd>{{ item.value }}</dd>
        </span>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.spec-tiles h2 {
  margin: 0 0 var(--space-3);
  font-size: 16px;
}

.spec-tiles__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: var(--space-2);
  margin: 0;
}

.spec-tiles__tile {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--color-surface-alt) 45%, var(--color-surface));
  transition:
    transform 0.15s,
    border-color 0.15s;
}

.spec-tiles__tile:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, var(--color-accent) 35%, var(--color-border));
}

/* long values such as "what is included" take the full width */
.spec-tiles__tile--wide {
  grid-column: 1 / -1;
}

.spec-tiles__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: var(--radius-md);
  background: var(--gradient-brand);
  color: #fff;
  box-shadow: 0 4px 12px color-mix(in srgb, var(--color-accent) 25%, transparent);
}

.spec-tiles__text {
  display: grid;
  min-width: 0;
}

.spec-tiles__text dt {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.spec-tiles__text dd {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  overflow-wrap: anywhere;
}
</style>

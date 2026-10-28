<script setup>
// A small coloured label. Pick a colour with tone="blue" | "teal" | "purple" | "amber" | "neutral".
defineProps({
  tone: {
    type: String,
    default: 'neutral',
    validator: (v) => ['neutral', 'blue', 'teal', 'purple', 'amber'].includes(v),
  },
})
</script>

<template>
  <span class="base-tag" :class="`base-tag--${tone}`"><slot /></span>
</template>

<style scoped>
.base-tag {
  display: inline-block;
  border-radius: var(--radius-sm);
  padding: 3px 8px;
  font-size: 12px;
  font-weight: 600;
  margin: 2px 4px 2px 0;
}

.base-tag--neutral {
  background: var(--color-surface-alt);
  color: var(--color-text-muted);
}

.base-tag--blue {
  background: var(--color-blue-soft);
  color: var(--color-blue);
}

.base-tag--teal {
  background: var(--color-teal-soft);
  color: var(--color-teal);
}

.base-tag--purple {
  background: var(--color-purple-soft);
  color: var(--color-purple);
}

.base-tag--amber {
  background: var(--color-amber-soft);
  color: var(--color-amber);
}
</style>

<script setup>
// The box shown when a list has nothing to show, or when loading failed.
//   <EmptyState :icon="CarFront" title="No cars yet">...</EmptyState> icon, title and text
// Buttons or links for what to do next go in the #actions slot.
// When it stands in for the whole page (a car that was removed), title-tag="h1" makes its title
// the page's heading.
defineProps({
  icon: { type: [Object, Function], default: null },
  title: { type: String, default: '' },
  titleTag: { type: String, default: 'strong', validator: (v) => ['strong', 'h1'].includes(v) },
  tone: { type: String, default: 'neutral', validator: (v) => ['neutral', 'error'].includes(v) },
})
</script>

<template>
  <div
    class="empty-state"
    :class="`empty-state--${tone}`"
    :role="tone === 'error' ? 'alert' : undefined"
  >
    <span v-if="icon" class="empty-state__icon"><component :is="icon" :size="26" /></span>
    <component :is="titleTag" v-if="title" class="empty-state__title">{{ title }}</component>
    <div class="empty-state__text"><slot /></div>
    <div v-if="$slots.actions" class="empty-state__actions"><slot name="actions" /></div>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: 36px 24px;
  text-align: center;
  color: var(--color-text-muted);
  border: 1.5px dashed var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-card);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

.empty-state__icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin-bottom: var(--space-1);
  border-radius: 16px;
  color: var(--color-accent);
  background: var(--color-accent-soft);
}

.empty-state--error .empty-state__icon {
  color: var(--color-amber);
  background: var(--color-amber-soft);
}

.empty-state__title {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 17px;
  color: var(--color-text);
}

.empty-state__text {
  max-width: 420px;
  font-size: 14px;
}

.empty-state__text :deep(a) {
  color: var(--color-accent);
  font-weight: 600;
}

.empty-state__text :deep(p) {
  margin: 0;
}

.empty-state__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);
  margin-top: var(--space-1);
}
</style>

<script setup>
// The box shown when a list has nothing to show, while something loads, or when loading failed.
//   <EmptyState loading>Loading cars...</EmptyState>                 spinner + text
//   <EmptyState :icon="CarFront" title="No cars yet">...</EmptyState> icon, title and text
// Buttons or links for what to do next go in the #actions slot.
defineProps({
  icon: { type: [Object, Function], default: null },
  title: { type: String, default: '' },
  loading: { type: Boolean, default: false },
  tone: { type: String, default: 'neutral', validator: (v) => ['neutral', 'error'].includes(v) },
})
</script>

<template>
  <div
    class="empty-state"
    :class="`empty-state--${tone}`"
    :role="tone === 'error' ? 'alert' : loading ? 'status' : undefined"
  >
    <span v-if="loading" class="empty-state__spinner" aria-hidden="true" />
    <span v-else-if="icon" class="empty-state__icon"><component :is="icon" :size="26" /></span>
    <strong v-if="title" class="empty-state__title">{{ title }}</strong>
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
  margin-top: var(--space-1);
}

.empty-state__spinner {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-accent);
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

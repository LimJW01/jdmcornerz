<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  variant: { type: String, default: 'primary', validator: (v) => ['primary', 'ghost'].includes(v) },
  // Use type="submit" for the button that sends a form.
  type: { type: String, default: 'button' },
  // Give it a page address (`to`) and it becomes a link that looks like a button.
  to: { type: [String, Object], default: null },
})
</script>

<template>
  <RouterLink v-if="to" :to="to" class="base-button" :class="`base-button--${variant}`">
    <slot />
  </RouterLink>
  <button v-else class="base-button" :class="`base-button--${variant}`" :type="type">
    <slot />
  </button>
</template>

<style scoped>
.base-button {
  display: inline-block;
  padding: 9px 14px;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: 14px;
  margin: var(--space-2) var(--space-2) 0 0;
  text-decoration: none;
}

.base-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.base-button--primary {
  background: var(--color-accent);
  color: var(--color-on-accent);
  border: 0;
  font-weight: 600;
}

.base-button--primary:hover:not(:disabled) {
  background: var(--color-accent-hover);
}

.base-button--ghost {
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  font-weight: 600;
}

.base-button--ghost:hover:not(:disabled) {
  background: var(--color-surface-alt);
}
</style>

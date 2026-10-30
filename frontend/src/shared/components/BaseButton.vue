<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  variant: { type: String, default: 'primary', validator: (v) => ['primary', 'ghost'].includes(v) },
  // Use type="submit" for the button that sends a form.
  type: { type: String, default: 'button' },
  // Give it a page of this site (`to`) or an outside address (`href`) and it becomes a link that
  // looks like a button.
  to: { type: [String, Object], default: null },
  href: { type: String, default: null },
  // While true, a spinner shows next to the label and the button cannot be pressed again
  // (e.g. while a form is being sent).
  loading: { type: Boolean, default: false },
})
</script>

<template>
  <RouterLink v-if="to" :to="to" class="base-button" :class="`base-button--${variant}`">
    <slot />
  </RouterLink>
  <a v-else-if="href" :href="href" class="base-button" :class="`base-button--${variant}`">
    <slot />
  </a>
  <button
    v-else
    class="base-button"
    :class="`base-button--${variant}`"
    :type="type"
    :disabled="loading"
    :aria-busy="loading"
  >
    <span v-if="loading" class="base-button__spinner" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped>
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition:
    transform 0.15s,
    box-shadow 0.15s,
    background-color 0.15s;
}

.base-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.base-button[aria-busy='true'] {
  cursor: progress;
}

.base-button__spinner {
  width: 15px;
  height: 15px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

/* Main button: gradient with a soft coloured glow that grows on hover. */
.base-button--primary {
  background: var(--gradient-brand);
  color: var(--color-on-accent);
  border: 0;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--color-accent) 35%, transparent);
}

.base-button--primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: var(--shadow-glow);
}

.base-button--primary:active:not(:disabled) {
  transform: translateY(0);
}

.base-button--ghost {
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.base-button--ghost:hover:not(:disabled) {
  background: var(--color-surface-alt);
  transform: translateY(-1px);
}
</style>

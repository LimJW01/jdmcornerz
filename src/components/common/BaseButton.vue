<script setup>
defineProps({
  variant: { type: String, default: 'primary', validator: (v) => ['primary', 'ghost'].includes(v) },
})
</script>

<template>
  <button class="base-button" :class="`base-button--${variant}`" type="button">
    <slot />
  </button>
</template>

<style scoped>
.base-button {
  padding: 9px 14px;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: 14px;
  margin: var(--space-2) var(--space-2) 0 0;
}

.base-button--primary {
  background: var(--color-accent);
  color: #fff;
  border: 0;
}

.base-button--ghost {
  background: none;
  color: var(--color-text);
  border: 1px solid var(--color-border);
}
</style>

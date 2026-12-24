<script setup>
// A small label for a fact about something, e.g. a chassis code or "Comes to you".
</script>

<template>
  <span class="base-tag"><slot /></span>
</template>

<style scoped>
.base-tag {
  display: inline-block;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: 2px 7px;
  color: var(--color-text-muted);
  font-size: 12px;
}
</style>

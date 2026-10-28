<template>
  <span class="base-tag"><slot /></span>
</template>

<style scoped>
.base-tag {
  display: inline-block;
  background: var(--color-surface-alt);
  border-radius: var(--radius-sm);
  padding: 3px 8px;
  font-size: 12px;
  margin: 2px 4px 2px 0;
}
</style>

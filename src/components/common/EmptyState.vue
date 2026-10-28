<template>
  <div class="empty-state"><slot /></div>
</template>

<style scoped>
.empty-state {
  color: var(--color-text-muted);
  padding: 36px 24px;
  text-align: center;
  border: 1.5px dashed var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-card);
}
</style>

<script setup>
// A small coloured label, e.g. "Pending" (yellow) or "Confirmed" (green).
// tone: success (green), warning (yellow), danger (red) or muted (grey).
// Status lists keep both together, so a page can write:
//   <StatusBadge v-bind="BOOKING_STATUS[booking.status]" />
defineProps({
  label: { type: String, required: true },
  tone: {
    type: String,
    default: 'muted',
    validator: (v) => ['success', 'warning', 'danger', 'muted'].includes(v),
  },
})
</script>

<template>
  <span class="status-badge" :class="`status-badge--${tone}`">{{ label }}</span>
</template>

<style scoped>
.status-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.status-badge--success {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.status-badge--warning {
  background: var(--color-amber-soft);
  color: var(--color-amber);
}

.status-badge--danger {
  background: var(--color-accent-soft);
  color: var(--color-accent-hover);
}

.status-badge--muted {
  background: var(--color-surface-alt);
  color: var(--color-text-muted);
}
</style>

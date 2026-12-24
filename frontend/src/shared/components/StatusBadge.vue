<script setup>
// A status with a small lamp in front of it, like a warning light on a dashboard, e.g. "Pending"
// (yellow) or "Confirmed" (green).
// tone: success (green), warning (yellow), danger (red) or muted (grey, lamp off).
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
  --lamp: var(--color-text-muted);

  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
}

.status-badge::before {
  content: '';
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--lamp);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--lamp) 20%, transparent);
}

.status-badge--success {
  --lamp: var(--color-success);
}

.status-badge--warning {
  --lamp: var(--color-amber);
}

.status-badge--danger {
  --lamp: var(--color-led);
}

.status-badge--muted {
  color: var(--color-text-muted);
}
</style>

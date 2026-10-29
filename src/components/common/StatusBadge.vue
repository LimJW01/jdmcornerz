<script setup>
import { computed } from 'vue'

// A small coloured label with a status, e.g. "Pending" (yellow) or "Confirmed" (green).
// `statuses` is the list of labels and colours, e.g. BOOKING_STATUS from constants/bookings.js.
const props = defineProps({
  status: { type: String, required: true },
  statuses: { type: Object, required: true },
})

const info = computed(() => props.statuses[props.status] ?? { label: props.status, tone: 'muted' })
</script>

<template>
  <span class="status-badge" :class="`status-badge--${info.tone}`">{{ info.label }}</span>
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

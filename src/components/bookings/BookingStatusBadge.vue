<script setup>
import { computed } from 'vue'
import { BOOKING_STATUS } from '@/constants/bookings'

// A small coloured label with a booking's status, e.g. "Pending" (yellow) or "Confirmed" (green).

const props = defineProps({
  status: { type: String, required: true },
})

const info = computed(() => BOOKING_STATUS[props.status] ?? { label: props.status, tone: 'muted' })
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

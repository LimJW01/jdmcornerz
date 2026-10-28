<script setup>
import { computed } from 'vue'
import { BOOKING_STATUS } from '@/constants/bookings'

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
  border: 1px solid currentColor;
}

.status-badge--success {
  color: var(--color-success);
}

.status-badge--warning {
  color: var(--color-warning-text);
}

.status-badge--danger {
  color: var(--color-accent);
}

.status-badge--muted {
  color: var(--color-text-muted);
}
</style>

<script setup>
import { computed } from 'vue'
import { t } from '@/shared/composables/useLanguage'

// Shows a rating as stars, e.g. 4 -> ★★★★☆ (a decimal like 4.6 is rounded to 5 stars).
const props = defineProps({
  value: { type: Number, required: true },
})

const filled = computed(() => Math.min(5, Math.max(0, Math.round(props.value))))
</script>

<template>
  <span class="stars" role="img" :aria-label="t('{value} out of 5 stars', { value })">
    {{ '★'.repeat(filled) }}<span class="stars__empty">{{ '★'.repeat(5 - filled) }}</span>
  </span>
</template>

<style scoped>
.stars {
  color: var(--color-star);
  letter-spacing: 1px;
}

.stars__empty {
  color: var(--color-border);
}
</style>

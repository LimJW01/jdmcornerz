<script setup>
import BaseButton from '@/components/common/BaseButton.vue'

defineProps({
  car: { type: Object, required: true },
})

// Tells the parent page "the user clicked Remove" so the page can do the removing.
defineEmits(['remove'])
</script>

<template>
  <article class="garage-car-card">
    <h3>🚗 {{ car.name }}</h3>
    <div class="garage-car-card__note">{{ car.note || 'No notes' }}</div>
    <BaseButton variant="ghost" @click="$emit('remove', car.id)">Remove</BaseButton>
  </article>
</template>

<style scoped>
.garage-car-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: 14px;
}

h3 {
  margin: 0 0 var(--space-1);
  font-size: 17px;
}

.garage-car-card__note {
  color: var(--color-text-muted);
  font-size: 13px;
}
</style>

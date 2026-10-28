<script setup>
import { CalendarCheck, CarFront, Trash2 } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseCard from '@/components/common/BaseCard.vue'
import CardMedia from '@/components/common/CardMedia.vue'

defineProps({
  car: { type: Object, required: true },
})

// Tells the parent page "the user clicked Remove" so the page can do the removing.
defineEmits(['remove'])
</script>

<template>
  <BaseCard>
    <template #media>
      <CardMedia :tone="car.id + 1" :icon="CarFront" badge="In my garage" />
    </template>

    <h3 class="garage-name">{{ car.name }}</h3>
    <p class="garage-note">{{ car.note || 'No notes yet' }}</p>

    <template #footer>
      <BaseButton :to="{ name: 'workshops' }"
        ><CalendarCheck :size="15" /> Book a service</BaseButton
      >
      <BaseButton variant="ghost" @click="$emit('remove', car.id)">
        <Trash2 :size="15" /> Remove
      </BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.garage-name {
  margin: 0;
  font-size: 18px;
}

.garage-note {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 14px;
}
</style>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { CalendarCheck, CarFront } from 'lucide-vue-next'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import { GARAGE_REMINDERS } from '@/modules/garage/constants/garage'
import { getReminderStatus } from '@/modules/garage/utils/reminders'

// One car in My garage, with its three reminders (road tax, insurance, next service).
const props = defineProps({
  car: { type: Object, required: true },
})

const detailRoute = computed(() => ({ name: 'garage-car-detail', params: { id: props.car.id } }))
</script>

<template>
  <BaseCard>
    <template #media>
      <RouterLink :to="detailRoute" class="card-photo card-photo--short">
        <CardMedia :tone="car.id + 1" :icon="CarFront" badge="In my garage" />
      </RouterLink>
    </template>

    <h3 class="card-title">
      <RouterLink :to="detailRoute">{{ car.name }}</RouterLink>
    </h3>
    <p class="card-meta">{{ car.note || 'No notes yet' }}</p>

    <dl class="spec-list garage-car-card__reminders">
      <template v-for="reminder in GARAGE_REMINDERS" :key="reminder.field">
        <dt>{{ reminder.label }}</dt>
        <dd><StatusBadge v-bind="getReminderStatus(car[reminder.field])" /></dd>
      </template>
    </dl>

    <template #footer>
      <BaseButton :to="detailRoute" variant="ghost">Service log &amp; reminders</BaseButton>
      <BaseButton :to="{ name: 'workshops' }">
        <CalendarCheck :size="15" /> Book a service
      </BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.garage-car-card__reminders {
  align-items: center;
  margin: var(--space-2) 0 0;
}
</style>

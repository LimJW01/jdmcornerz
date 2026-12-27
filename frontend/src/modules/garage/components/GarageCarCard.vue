<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { CalendarCheck } from 'lucide-vue-next'
import LegendCar from '@/shared/art/LegendCar.vue'
import PartRender from '@/shared/art/PartRender.vue'
import { legendCarFor } from '@/shared/art/legendCars'
import BaseButton from '@/shared/components/BaseButton.vue'
import BaseCard from '@/shared/components/BaseCard.vue'
import CardMedia from '@/shared/components/CardMedia.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import { GARAGE_REMINDERS } from '@/modules/garage/constants/garage'
import { getReminderStatus } from '@/modules/garage/utils/reminders'
import { t } from '@/shared/composables/useLanguage'

// One car in My garage, with its three reminders (road tax, insurance, next service). It
// is in a dark studio: the model drawn in light when its name has the chassis code of one of our
// signature cars, or a wheel.
const props = defineProps({
  car: { type: Object, required: true },
})

const model = computed(() => props.car.name.split(' ').map(legendCarFor).find(Boolean))

const detailRoute = computed(() => ({ name: 'garage-car-detail', params: { id: props.car.id } }))
</script>

<template>
  <BaseCard>
    <template #media>
      <RouterLink :to="detailRoute" class="card-photo garage-car-card__photo">
        <CardMedia dark>
          <LegendCar v-if="model" :model="model" />
          <PartRender v-else name="wheel" />
        </CardMedia>
      </RouterLink>
    </template>

    <h3 class="card-title">
      <RouterLink :to="detailRoute">{{ car.name }}</RouterLink>
    </h3>
    <div class="card-meta">{{ car.note || t('No notes yet') }}</div>

    <dl class="spec-list garage-car-card__reminders">
      <template v-for="reminder in GARAGE_REMINDERS" :key="reminder.field">
        <dt>{{ reminder.label }}</dt>
        <dd><StatusBadge v-bind="getReminderStatus(car[reminder.field])" /></dd>
      </template>
    </dl>

    <template #footer>
      <BaseButton :to="detailRoute" variant="ghost">{{ t('Service log & reminders') }}</BaseButton>
      <BaseButton :to="{ name: 'workshops' }">
        <CalendarCheck :size="15" /> {{ t('Book a service') }}
      </BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.garage-car-card__photo {
  aspect-ratio: 16 / 9;
}

.garage-car-card__reminders {
  align-items: center;
  margin: var(--space-2) 0 0;
}
</style>

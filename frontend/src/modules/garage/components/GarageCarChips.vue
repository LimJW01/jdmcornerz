<script setup>
import { useGarage } from '@/modules/garage/composables/useGarage'
import { t } from '@/shared/composables/useLanguage'

// Under a "Your car" field: one tap fills in the name of a car from My garage. Shows nothing for
// someone without saved cars.
//   <GarageCarChips v-model="carName" />
const carName = defineModel({ type: String, required: true })

const { cars } = useGarage()
</script>

<template>
  <div v-if="cars.length" class="garage-car-chips">
    <span class="form-hint">{{ t('From your garage:') }}</span>
    <button
      v-for="car in cars"
      :key="car.id"
      type="button"
      class="choice-chip"
      :class="{ 'choice-chip--on': carName === car.name }"
      :aria-pressed="carName === car.name"
      @click="carName = car.name"
    >
      {{ car.name }}
    </button>
  </div>
</template>

<style scoped>
.garage-car-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
</style>

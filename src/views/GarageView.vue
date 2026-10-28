<script setup>
import { ref } from 'vue'
import { TriangleAlert, Warehouse } from 'lucide-vue-next'
import BaseButton from '@/components/common/BaseButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import GarageCarCard from '@/components/garage/GarageCarCard.vue'
import { useGarage } from '@/composables/useGarage'

const { cars, loading, error, addCar, removeCar } = useGarage()

const carName = ref('')
const carNote = ref('')
const actionError = ref('')

async function handleAddCar() {
  const name = carName.value.trim()
  if (!name) {
    actionError.value = 'Please type a car name first.'
    return
  }
  actionError.value = ''
  try {
    await addCar({ name, note: carNote.value.trim() })
    carName.value = ''
    carNote.value = ''
  } catch (err) {
    console.error(err)
    actionError.value = 'Could not save your car. Please try again.'
  }
}

async function handleRemoveCar(id) {
  actionError.value = ''
  try {
    await removeCar(id)
  } catch (err) {
    console.error(err)
    actionError.value = 'Could not remove the car. Please try again.'
  }
}
</script>

<template>
  <section>
    <h1>My garage</h1>
    <p class="page-subtitle">Your cars, saved to your account. Only you can see them.</p>

    <div class="filter-row">
      <input v-model="carName" type="text" placeholder="Car name e.g. Mazda RX-7 FD3S" />
      <input v-model="carNote" type="text" placeholder="Note e.g. 13B rebuilt 2024" />
      <BaseButton @click="handleAddCar">Add car</BaseButton>
    </div>
    <p v-if="actionError" class="garage-error">{{ actionError }}</p>

    <EmptyState v-if="loading" loading>Loading your garage...</EmptyState>
    <EmptyState v-else-if="error" tone="error" :icon="TriangleAlert">
      Could not load your garage. Please try again later.
    </EmptyState>
    <div v-else-if="cars.length" class="card-grid">
      <GarageCarCard v-for="car in cars" :key="car.id" :car="car" @remove="handleRemoveCar" />
    </div>
    <EmptyState v-else :icon="Warehouse" title="Your garage is empty">
      Add your first car above to keep its details and book services faster.
    </EmptyState>
  </section>
</template>

<style scoped>
.garage-error {
  color: var(--color-accent);
  font-size: 14px;
}
</style>

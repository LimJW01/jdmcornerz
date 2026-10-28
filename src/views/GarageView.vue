<script setup>
import { ref } from 'vue'
import { Plus, TriangleAlert, Warehouse } from 'lucide-vue-next'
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
  const car = cars.value.find((item) => item.id === id)
  if (!confirm(`Remove "${car?.name}" from your garage?`)) return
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

    <!-- A real form, so pressing Enter also adds the car -->
    <form class="garage-form" @submit.prevent="handleAddCar">
      <label>
        <span>Car</span>
        <input v-model="carName" type="text" maxlength="80" placeholder="e.g. Mazda RX-7 FD3S" />
      </label>
      <label>
        <span>Note (optional)</span>
        <input v-model="carNote" type="text" maxlength="120" placeholder="e.g. 13B rebuilt 2024" />
      </label>
      <BaseButton type="submit" class="garage-form__button"><Plus :size="16" /> Add car</BaseButton>
    </form>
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
.garage-form {
  display: grid;
  grid-template-columns: 1.2fr 1fr auto;
  align-items: end;
  gap: var(--space-3);
  margin: var(--space-4) 0;
  padding: 18px 20px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-card);
  box-shadow: var(--shadow-card);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

.garage-form label {
  display: grid;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
}

.garage-form__button {
  margin: 0;
  padding: 11px 18px;
}

@media (max-width: 640px) {
  .garage-form {
    grid-template-columns: 1fr;
  }
}

.garage-error {
  color: var(--color-accent);
  font-size: 14px;
}
</style>

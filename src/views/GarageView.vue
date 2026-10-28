<script setup>
import { ref } from 'vue'
import BaseButton from '@/components/common/BaseButton.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import GarageCarCard from '@/components/garage/GarageCarCard.vue'
import { useGarage } from '@/composables/useGarage'

const { cars, addCar, removeCar } = useGarage()

const carName = ref('')
const carNote = ref('')

function handleAddCar() {
  const name = carName.value.trim()
  if (!name) {
    alert('Please type a car name first.')
    return
  }
  addCar({ name, note: carNote.value.trim() })
  carName.value = ''
  carNote.value = ''
}
</script>

<template>
  <section>
    <h1>My garage</h1>
    <p class="page-subtitle">Save your cars. (Stored only in your own browser for now.)</p>

    <div class="filter-row">
      <input v-model="carName" type="text" placeholder="Car name e.g. Mazda RX-7 FD3S" />
      <input v-model="carNote" type="text" placeholder="Note e.g. 13B rebuilt 2024" />
      <BaseButton @click="handleAddCar">Add car</BaseButton>
    </div>

    <div v-if="cars.length" class="card-grid">
      <GarageCarCard v-for="car in cars" :key="car.id" :car="car" @remove="removeCar" />
    </div>
    <EmptyState v-else>Your garage is empty. Add your first car above.</EmptyState>
  </section>
</template>
